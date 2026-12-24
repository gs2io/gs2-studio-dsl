# gs2-studio-dsl for LLM coding agents

Instructions for an agent that writes or edits a GS2 Studio package DSL. Follow them literally. Section names in
[REFERENCE.md](REFERENCE.md) are linked where an API is involved.

## 1. What the DSL is

- A package DSL is a TypeScript module that calls `definePackage({ ... })` and exports the package definition (or the
  result of `.build()`). GS2 Studio's `dsl build` command evaluates it, validates the package, and saves it into a GS2
  Studio project.
- This npm package (`gs2-studio-dsl`) contains type declarations only. It has no runtime; never try to run a DSL with
  Node, `ts-node`, a bundler or a test runner. Only `dsl build` evaluates it.
- `dsl build` does not type-check. It removes types with Node's type stripping and runs the result. Type errors you do
  not catch with `tsc --noEmit` become run-time failures or wrong packages.
- The generated package files in the project (`packages/<id>/**`, `project.json`) are output. Never edit them; change
  the DSL and rebuild.

## 2. Project layout

```text
<project>/                  GS2 Studio project (project.json, packages/)
<dsl>/
  index.ts                  the entry: exports exactly one definePackage({...}) or .build() result
  id-ledger.json            ids of the package; created by dsl build --write-ledger; keep it with index.ts
  dependency-surface.json   written by dsl build: what this package publishes to packages that depend on it
  surfaces/<packageId>.json written by dsl surfaces: what each package of the project publishes
  surfaces/<packageId>.md   written by dsl surfaces: how to use a package that has usage notes
  tsconfig.json             the tsconfig from the README
  package.json              devDependencies: gs2-studio-dsl, typescript
```

Besides `gs2-studio-dsl` and `gs2-studio-dsl/gs2`, a module may import only by relative path (`./...` or `../...`,
anywhere on disk): `.ts` files (the extension may be left out), `.json` files, and any file as text with `?raw`. Nothing
else (see [Modules and imports](REFERENCE.md#modules-and-imports)).

## 3. Workflow

`<GS2 Studio>` is the GS2 Studio executable (the README gives its path per platform).

To start a new `<dsl>`, run `"<GS2 Studio>" dsl init --dir <project> --out <dsl>`, then `npm install` in `<dsl>`.
Without `--package-id`, `dsl init` takes over the project's sole empty local package (copying any dependencies already
added to it into the starter `index.ts`), or falls back to the name of `<dsl>`. Pass `--package-id <id>` to name a
specific package. It writes `package.json`, `tsconfig.json`, a starter `index.ts`, `surfaces/`, these documents under
`docs/`, and an `AGENTS.md` that lists the commands below with the executable's path; the first build writes the
ledger. It refuses when one of its files exists or when the target package already holds definitions or data.
After GS2 Studio is updated, `"<GS2 Studio>" dsl init --refresh --dir <project> --out <dsl>` writes `docs/`, `AGENTS.md`
and `CLAUDE.md` again and declares the new `gs2-studio-dsl` in `package.json`, changing nothing else; run `npm install`
after it. A build prints an `[info]` line with that command when `package.json` declares another version, a refused
build too.
A package keeps the version it was added with; a GS2 Studio update does not move it, and older notes
(`surfaces/<packageId>.md`) cannot tell you what they lack. So before you start on a request, run
`"<GS2 Studio>" package update --dir <project>` with the same source option as `package add` (`package search` prints
it) for each dependency the request builds on (whose rows, actions or generated components it uses or changes; not the
ones it adds or does not touch): it moves the package to its newest version and prints `<id>@<old> → <new>`; any other
first line means it already was the newest. Then write the surfaces again (step 2 below) and read the notes, and name
the packages that moved first in your report: the user did not ask for the update, and a newer version can rename what
the game's own code uses. A package that came with another one is
added to the project's own package by the update, and the next build takes it out of that package again with a
warning that prints the declaration for `definePackage({ dependencies })`; add it, or leave it out (the project keeps
the newer version either way).

1. Put every dependency in the project first: add it with `"<GS2 Studio>" package add --dir <project> ...`
   (`"<GS2 Studio>" package search` finds it and prints the arguments), or, for a package you author too, build it into
   the project with `dsl build`. The DSL cannot install packages. Then declare it in `definePackage({ dependencies })`
   too, with the spec `package add` prints: `dsl build` makes the package what the DSL declares, so a dependency that
   `package add` added and the DSL does not declare is taken out of the project by the next build, which warns about it.
2. If the package depends on other packages, write their surfaces (one file per package of the project):
   `"<GS2 Studio>" dsl surfaces --dir <project> --out <dsl>/surfaces`
   Before you use a dependency, read `<dsl>/surfaces/<packageId>.md` when it exists: the package's own notes on how
   to use it in the DSL and in the game, and what to check.
3. Write or edit `<dsl>/index.ts`. When the package depends on other packages, declare the dependencies first and build
   (steps 4 to 7): the build then names the types of the dependencies that need rows from this package. That first build
   lists every such type in `No master data is registered for domain model "<Type>"` lines; this is expected, and the
   lines are the list of rows to add.
4. Type-check: `npx tsc --noEmit -p <dsl>`. Fix every error before building.
5. First build of a new package:
   `"<GS2 Studio>" dsl build --dir <project> --entry <dsl>/index.ts --write-ledger`
   It replaces the project's package with the id `definePackage({ id })` declares (or adds it beside the project's
   other packages when no package with that id exists), leaving other packages unchanged, except an empty local package
   beside it (such as a `local-project` left from before the DSL): the build takes out of that one's dependencies each
   package this one depends on as well, and says so in an `[info]` line; the project keeps them through this package.
   When that empty package still shares one through a package only it declares, the build is refused
   (`CLI_DSL_REDUNDANT_EMPTY_PACKAGE`) and prints how to fix it, such as the dependency entry to add to
   `definePackage({ dependencies })`. Without `--target-package`, `package add` and `package remove` leave such an
   empty package out when they choose the package to change.
6. Later builds: the same command without `--write-ledger`. Add `--write-ledger` only when the build reports missing
   ledger tokens for things you added (a type, property, row or transform, or the first UI component, delegated action,
   `UiCond.rowElement` or `UiSource.rowProp` on a dependency's type you declare no overlay of, which adds that type's
   token) and reports no token as "not current".
   A "not current" token means a rename or removal: handle it as in section 4 first.
7. Read what a build that saved the package prints on stderr: the `[error]` and `[warning]` lines `project check`
   reports for the project. The build exits with 0 because it saved the package, but each line says what deploy or code
   generation will do wrong or leave out. Fix each one the DSL can fix (section 6) and build again; tell the user about a
   line on another package that the DSL does not change. What Unity code generation alone refuses is not printed here
   (see [Building with dsl build](REFERENCE.md#building-with-dsl-build)): run
   `"<GS2 Studio>" project check --dir <project>`, which checks Unity code generation too, and fix what it reports.
   The build's last line counts the errors and warnings, such as
   `project check (without Unity code generation): 0 error(s), 2 warning(s)`, and
   starts with `project check (without Unity code generation): no errors or warnings` when there is none. An `[info]`
   line that names a dependency's types with no rows yet asks for their rows when the game uses those types: their
   package's usage notes say which rows the game writes, and without them deploy sends those GS2 resources empty.
8. Keep `id-ledger.json` and `dependency-surface.json` with `index.ts`; under version control, commit them together.
   Whether to use version control is the user's choice: do not create a repository unless the user asks.

A build that fails a check writes nothing. On failure, read every listed problem, fix the DSL, and rerun.

## 4. Hard rules

MUST:

- Export exactly one `definePackage({ ... })` (or `.build()`) result from the entry.
- Register every domain type definition you reference in `definePackage({ domainTypes: [...] })`. Refer to types,
  resources and action transforms by their definition handles (never by raw type name strings).
- Use thunks (`() => Type` or `() => resource`) when two definitions refer to each other or when a definition refers to
  one declared later in the file. A thunk defers the value, not its type: when a type's `delegatedActions` names
  `targetResource: () => resource` and that resource's definition reads the type back (a rate model whose rows are the
  type's, for example), `tsc` reports TS7022 or TS7023 ("implicitly has type 'any'"). Register that delegated action on
  the package instead (`definePackage({ delegatedActions })`, [Delegated actions](REFERENCE.md#delegated-actions)).
- Import types with `import type` or `type` specifiers (`import { type LocalizedDisplay, PT } from "gs2-studio-dsl"`).
- Name domain types in PascalCase and properties in camelCase. Never declare a property named `id`.
- Bind every `.masterData()` property in some master data resource and every `.userData()` property in some user data
  resource, or remove the hint.
- Put a `defineUiComponent`, and the type of a `UiSource.rowProp`, only on a type that gets a Handler; `dsl build`
  refuses either on a type without one and says why. A dependency's type gets one when `types.<Type>.generatedHandlers`
  of its surface is not `[]` (`mountedBy` names the dependency's resources that mount it), or when your package mounts
  its overlay of the type itself. A type gets one only when a user data resource, or a master data resource of a model
  other than a namespace, mounts it.
- Before you use a dependency, read `surfaces/<packageId>.md` when it exists. It is the package's own usage notes:
  which rows to author, which of its items and Handlers the game uses, and what to check.
- To use what a dependency does as it is (for example a dependency whose transforms are all the game needs), declare
  the dependency and call its transforms; add rows, resources or UI only for what the surface or a build asks
  for. The dependency's own UI components (`types.<Type>.uiComponents`) are generated with it, and the game places
  the Handler that holds the row they show (its usage notes say which). See
  [Rows in the game](REFERENCE.md#rows-in-the-game).
- Use a button a dependency ships (`kind: "buttonAction"` in `types.<Type>.uiComponents`, with the `method` it calls)
  instead of writing one that calls the same action.
- Show the time left until a timestamp (a row's next scheduled change) with a `UiItem.countdown`, or the one a dependency
  lists in `types.<Type>.uiComponents` (`kind: "countdown"`), never with a hand-written timer: it counts on the
  session's GS2 clock, which `DateTime.UtcNow` is not. When GS2 changes the row at that time without an action (a daily
  reset, an event's end), give the countdown `invalidateAtZero: true` instead of a script that calls `Invalidate()`; a
  dependency's countdown listed with `invalidateAtZero: true` already does. See [UI components](REFERENCE.md#ui-components).
- Place an `activeToggle` on a GameObject that stays active below the type's Handler, with what it shows or hides as
  its targets, never on a GameObject it hides: once hidden it stops listening and never shows it again. See
  [UI components](REFERENCE.md#ui-components).
- Before adding UI to a dependency's type, read `types.<Type>.uiComponents` of its surface. Its keys are the class
  names items are declared with; the generated Unity class is the type's generated name followed by the key (surface
  key `OpenButton` on `example-gift-shop`'s `GiftBox` → generated class `GiftBoxOpenButton`; a rename of the type
  changes the prefix, see [Item options](REFERENCE.md#item-options)). Each entry also gives what the item shows: a
  `templateLabel`'s `template` (per locale when it has several), the `fallbackText` shown while its value is unset, and
  the author's `description`. Reuse a listed item instead of adding one that shows the same, and give new items
  unlisted class names: a listed one replaces that item. A new item may show the type's published properties too, as
  their `bindingHint` in `propertyDetails` allows ([UI components](REFERENCE.md#ui-components)).
- A UI component, a delegated action, a `UiCond.rowElement` or a `UiSource.rowProp` on a dependency's type uses your overlay of that type when
  you declare one, and otherwise one overlay they all share. They never fail with `duplicateOverlaySource`, which is two
  `defineOverlayDomainType` of the same type. When you declare an overlay, give `defineUiComponent` its handle.
- When several surfaces list the same type (the same `canonicalPackageId` and `canonicalTypeId`, such as a character
  package's `Character` and a grade package's overlay of it), your package still has one overlay of it. Make it with
  `overlay(...)` of the surface whose names you need: each surface publishes the type with its own package's names and
  the inherited ones, so only the grade package's surface lists `grade`. Code generation writes one file per class name
  on the type. A class name the surface you overlay from already lists replaces that item (`dsl build` warns); a class
  name only another package's overlay of the type uses, with different content, makes `project check` and
  `codegen unity` fail because both packages write the same file; `dsl build` warns about it too when your package
  depends on that package. Read `types.<Type>.uiComponents` in each of those
  surfaces before naming an item. See [Which surface to overlay from](REFERENCE.md#which-surface-to-overlay-from).
- A button binds only scalar parameters. To pass a value of the row to a rate model mounted on a dependency's type
  (`Gs2Exchange:RateModel.Exchange`), such as the `propertyId` of a character a player owns, write `#{<key>}` where its
  action needs the value and give the package-form delegated action a `config` override: `{ parameterName: "config",
  source: { kind: "listEntries", entries: [{ kind: "fields", fields: [{ name: "key", source: { kind: "static", value:
  "<key>" } }, { name: "value", source: { kind: "domainProperty", propertyName: "<property>" } }] }] } }`. See
  [Passing a row's values to a dependency's rate model](REFERENCE.md#passing-a-rows-values-to-a-dependencys-rate-model).
- Write the screens' fixed text in the DSL while you write their UI: headings, button captions and words around values
  that the game shows in the player's language are `UiItem.templateLabel`s you add (no placeholders and `{}` sources
  for fixed text, [Localized templates](REFERENCE.md#localized-templates)), and a dependency ships them only where its
  surface lists one. Put each on a type whose `<Type>Handler` or `<Type>ListItemHandler` sits above that text in the
  scene, such as the type of the row it heads. A `<Type>ListHandler` does not count: a heading over a list goes on the
  type of a `<Type>Handler` above the list. Text that no such Handler sits above is the game's own.
- Give a single-entry type's row the type name in lower case as its id (`GameSettings` → `gamesettings`). The same id
  is the row its Handler holds and the row id to pass to `UiSource.rowProp`. For a dependency's type, read it from
  `types.<Type>.singleEntryRowId` of the surface, also when the surface lists no row (a player's own data that nobody
  authors); an overlay that renames the type keeps it. See
  [Keys and identity](REFERENCE.md#keys-and-identity).
- Refer to anything of another package only through `dependencyPackage(surface)` built from a surface file that
  `dsl surfaces` wrote (or, for a package you build yourself, the `dependency-surface.json` beside its ledger, which
  has the same content): `dep.type(...)`, `dep.overlay(...)`, `dep.typeId(...)`, `dep.propertyId(...)`,
  `dep.transformId(...)`, `dep.transformCall(...)`, `dep.transformProgram(...)`, `dep.resourceId(...)`,
  `dep.namespace(...)`. Declare the
  dependency in `definePackage({ dependencies: { [dep.packageId]: spec } })`. The spec of a package authored in the same
  project is `"*"`. An installed package has the spec of its source, as the `dependencies` of
  `<project>/packages/<packageId>/package.json` of the package that installed it declare it, range included: a package
  installed from GitHub is `github:<owner>/<repo>[@<range>]` without its subdirectory, and every package of the GS2
  Studio package repository is `github:gs2io/gs2-studio-package`. A package that came in as a dependency of another one
  appears in no `package.json` there: derive the spec from its entry in `<project>/project-lock.json`
  (`github:<owner>/<repo>` for `"sourceKind": "github"`, `npm:<packageName>@<version>` for `"sourceKind": "npm"`).
  Never give an installed package `"*"`; `dsl build` refuses it and prints the spec to declare (see
  [Dependencies](REFERENCE.md#dependencies)).
- Learn what a dependency needs from its surface file, not from its package files: `types.<Type>.propertyDetails`
  gives each property's `type`, `requirement` (for `conditional`, also its `condition`, in the form `Cond` returns,
  and `requiredWhenMet`; see [Conditions](REFERENCE.md#conditions)), `bindingHint` and, when it has
  one, its `display` (label and description per locale); `actionTransformSignatures.<Name>` gives each transform's category and parameters (an object keyed by
  parameter name, each with type, required and, when it has one, description); `types.<Type>.delegatedActions.<Method>.parameters` gives what a
  `UiItem.buttonAction` on that method takes as `args`; `types.<Type>.sort` gives the order of its rows, which an overlay of
  the type keeps unless it sets a `sort` other than id ascending. A `ref<T>` parameter or property takes a row id of `T`.
  The table of surface keys in [Dependencies](REFERENCE.md#dependencies) gives the form of each; the table in
  [Action transforms](REFERENCE.md#action-transforms) gives where a transform of each category may go.
- Call a dependency's transform with `dep.transformCall(name, { <parameter>: source })` (spread into an
  `actionPropertyTransforms` entry) or `dep.transformProgram(name, { <parameter>: source })` (in `actionProgram`),
  not with `dep.transformId(...)` and hand-written arguments, so `tsc` and `dsl build` check the parameter names. The
  two name a property differently: write `actionPropertyTransforms: prop => [...]` and give `transformCall`
  `prop("<property of the row>")`; `transformProgram` takes `{ kind: "domainProperty", source: Source.direct(...) }`.
  In the `prop => [...]` form `tsc` reports a wrong `prop("x")` on `"x"`, but any other mistake in its entries (a wrong
  `targetProperty` or `mode`) on `actionPropertyTransforms` itself, where the array form would point at the value; the
  message's last line names it. See the examples in [Overlay types](REFERENCE.md#overlay-types) and
  [Action programs](REFERENCE.md#action-programs-and-arguments).
- Add the rows a dependency's type needs from the project with `instance(dep.type("<Type>"), id, values)` in
  `definePackage({ instances: [...] })`: every type a build names in `No master data is registered for domain model
  "<Type>"`. When two dependencies that do not build on each other overlay the type (a dictionary package and a grade
  package both overlay `Character`), rows written with `dep.type(...)` reach both overlays and no single definition
  applies: declare your own overlay of the type, made as when several surfaces list the same type. The rows then read
  it, written with `dep.type(...)` or with your overlay. Never author a row whose id a surface lists for the same type (`shippedRowIds`,
  `shippedRowsOfDependencyTypes`): a package ships it, and a row with its id replaces it (use `overlayInstance`). Take
  the values from `types.<Type>.propertyDetails` of the surface. Give a value to every `requirement: "always"` property
  except `id` (the row id), `userData` properties and action lists
  (`list<consumeAction>` and the other action kinds): a missing one fails the build. Give one also to each
  `conditional` property with `requiredWhenMet: true` unless the row's values rule out its `condition`. An action list
  you leave out deploys as what `actionPropertyTransforms` add to it, or empty.
- A property or parameter of type `ref<<packageId>:<Type>>` takes a row of that package's type. Declare that package
  as a dependency if it is not one yet (its own surface file and spec), author the row with
  `instance(other.type("<Type>"), id, values)`, and give the row id as the value. See
  [A row of another package's type](REFERENCE.md#a-row-of-another-packages-type).
- Choose each property's binding hint by what reads its value, also for a property an overlay adds: the client, from
  the rows you author (a UI component shows it) → `.assetDelivery()`; only an `actionPropertyTransforms` argument → no
  hint; a field a master data resource of this package binds → `.masterData()`. See the table in
  [Property modifiers](REFERENCE.md#property-modifiers).
- Write property names as string literals where the DSL takes them. `tsc` checks each against the type it names
  (`UiSource.prop` against the `defineUiComponent` target, `sort`, `compositeKey`, `localizedProperties`,
  `targetProperty` and a transform argument's `prop(...)` against the type that declares them, `UiSource.rowProp`,
  `Source.direct` and row value keys against their type), reports a wrong one on the literal itself (but see the
  `prop => [...]` form above), and lists the names the type has. Write `UiItem` / `UiCond` / `UiSource` calls directly
  in `defineUiComponent`'s `items`. In a variable, a helper function or a `...` spread they name no property unless
  annotated: `function attackLabel(): UiItemSpec<PropertyNameOf<typeof Hero>>`, `const limited: UiConditionSpec<...> = ...`
  (a name parameter of such a helper is `name: PropertyNameOf<typeof Hero>`; a helper generic in the name instead
  passes it as the type argument: `UiItem.label<T>(className, UiSource.prop(name))`). A name typed as a plain `string`
  does not compile; any other helper that passes one on takes `<TName extends string>(name: TName)`. A computed row value key
  escapes `tsc`; `dsl build` still refuses it. See
  [Property names are type-checked](REFERENCE.md#property-names-are-type-checked).
- Regenerate surface files after a dependency changes. Never edit them by hand.
- In master data, use `Bind.domainProperty` only in a resource mounted on a domain type, and never use
  `Bind.domainProperties` (user data only). `dsl build` accepts both mistakes; the editor and code generation refuse
  them.
- When you edit `id-ledger.json`, keep the key order `schemaVersion`, `retired`, `random`, `deterministicOverrides` and
  keep the entries of each section sorted by token.

MUST NOT:

- Edit generated package JSON in the project.
- Delete a development-only setting, debug element or test value before a release, or move its ledger entry to
  `retired`: keep it with `developmentOnly(...)` or `byProfile(...)` and build the release with `--profile release`
  (section 11).
- Change, swap or reuse an existing id in `id-ledger.json`. Other packages and projects refer to these ids.
- Delete ledger entries. Move the entry of a removed thing from `random` to `retired`; move the id of a renamed thing to
  its new token. To bring a removed thing back as the same thing, move its entry from `retired` back to `random`
  ([The id ledger](REFERENCE.md#the-id-ledger) says how).
- Hand-write ids (`dt_...`, `prop_...`, `at_...`, `mdr_...`) in the DSL. Take them from a surface or let the build
  generate them.
- Use `enum`, `namespace` with values, parameter properties, top-level `await`, dynamic `import()` of the DSL modules,
  `node:*` modules or npm packages other than `gs2-studio-dsl`.
- Attach one `defineMasterDataResource` / `defineUserDataResource` definition in two places.
- Use one `defineInlineElement` schema for two list properties.
- Call a generated handler's `Reload` / `ReloadAsync` / `TryReloadAsync` or `Invalidate` after an action to refresh the
  view. Handlers and their UI components follow action results through the GS2 SDK cache. See
  [Rows in the game](REFERENCE.md#rows-in-the-game).

Names and ids:

- You write names; GS2 Studio stores ids. The ledger maps names (tokens such as `property:Item.count`) to ids.
- Renaming a property: rename it in `properties` first and run `tsc --noEmit`, which lists every place that still uses
  the old name (rows, `sort`, `localizedProperties`, transform arguments, UI sources, bindings). Change each, then build
  and move the id as below.
- Renaming a type, property, row or transform: the build reports the old token as "not current" and the new one as
  missing, in one line that says it looks like a rename and names the id to move when it can pair them. In
  `id-ledger.json`, move the old token's id to the new token in `random`, keeping its tokens sorted (otherwise
  `CLI_DSL_LEDGER_INVALID ... not canonical`), then build without `--write-ledger`. Never let
  `--write-ledger` record a new id for a renamed thing. Renaming a type also renames its `property:<Type>.<name>` and
  row tokens; move each of them, all before the next build. It also changes, without a message, the ids of the
  type's UI component and its items and of user data resources mounted on the type; keep them with
  `deterministicOverrides`. See [The id ledger](REFERENCE.md#the-id-ledger).
- Renaming a UI item (its class name) changes its id the same way. Keep it in `deterministicOverrides`
  (`"ui:<Type>:item:<NewClassName>": "<old item id>"`) so Unity scenes and prefabs keep the renamed component.
- Renaming a property needs no change to the class names of the UI items that show it (`HpLabel` may stay after `hp`
  becomes `health`): an item is keyed by its class name, not by the property. Rename the item
  only if asked, and then keep its id as above; only a kept id carries the generated script's GUID over, so scenes and
  prefabs stay wired. See [The id ledger](REFERENCE.md#the-id-ledger).
- A row id is letters, digits, `_`, `.` and `-`, at most 128 characters; a resource that binds `id` to a GS2 name sends
  it as that name (a GS2 model name), and some GS2 fields take fewer.
- A row token contains the row id. Before you treat a "not current" + "missing" row token pair as a rename of a
  composite-key row, check the new row id against the composite key rule below; a wrong id must be fixed in the DSL,
  not moved in the ledger.
- A composite-key row id is its key values joined with `.` in ascending order of the key members' property ids, not in
  the order passed to `compositeKey`. For your own type the ids are in your ledger: build the type with
  `--write-ledger` before adding its rows, read the ids, then add the rows. For a dependency's type, read the members
  in that order from its surface's `types.<Type>.compositeKey`. A `ref` member's value is the id of the row it refers to; when that row is
  itself composite-keyed, that is its composed id, `.` included. A wrong row id fails `dsl build`, which names each
  row's id and the id to use (`"<id>" → "<id to use>"`). See [Keys and identity](REFERENCE.md#keys-and-identity).

## 5. API cheat sheet

| Task | API | Reference |
| --- | --- | --- |
| Declare a package | `definePackage({ id, version, display?, dependencies?, domainTypes?, instances?, ... }).build()` | [Packages](REFERENCE.md#packages) |
| Label a package or type | `display` on `definePackage`; `localizedDisplay` on `defineDomainType` / `defineOverlayDomainType` / `defineInlineElement` | [Packages](REFERENCE.md#packages), [Domain types](REFERENCE.md#domain-types) |
| Declare a type | `defineDomainType(name, { properties, localizedDisplay?, localizedProperties?, singleEntry?, compositeKey?, sort?, delegatedActions? })` | [Domain types](REFERENCE.md#domain-types) |
| Declare a property | `PT.int32().masterData().required()`, `PT.ref(Item)`, `PT.enum("a", "b")` in `properties: { name: ... }` | [Properties](REFERENCE.md#properties) |
| Choose a binding hint | `.assetDelivery()` (the client shows it), none (only a transform argument), `.masterData()` (a resource binds it) | [Property modifiers](REFERENCE.md#property-modifiers) |
| Text shown in the player's language (a display name) | One `displayName: PT.localizedString().assetDelivery()`, rows `{ ja: "...", en: "..." }`, a `UiItem.label` on it; not one property per language | [Localized text](REFERENCE.md#localized-text) |
| Localized text in a template or a condition | `templateLabel` placeholder and `UiCond.truthy` / `eq` / `neq` read the player's locale's translation; never `gt`/`lt`, never against a number | [Localized text](REFERENCE.md#localized-text) |
| Fixed text and template words in the player's language (a heading, a button caption, `"{count} left"`) | `UiItem.templateLabel(className, { ja: "...", en: "..." }, sources)` with any BCP 47 locales (`zh-Hant`, `ko`, ...), every locale using the same placeholders; no placeholders and `{}` sources for fixed text. Not a hand-written localization script | [Localized templates](REFERENCE.md#localized-templates) |
| Conditional requirement | `.requiredWhen(Cond.eq("limited", true))` | [Conditions](REFERENCE.md#conditions) |
| Identity and order | `singleEntry: true`, `compositeKey: [...]`, `sort: { key, direction? }` | [Keys and identity](REFERENCE.md#keys-and-identity) |
| Author rows | `instance(definition, id, values)` in `instances: [...]` | [Instances](REFERENCE.md#instances) |
| Rows a dependency's type needs from the project | `instance(dep.type("<Type>"), id, values)` in `instances: [...]` | [Instances](REFERENCE.md#instances) |
| Change a row a dependency ships | `overlayInstance(type, sourceInstanceId, { overrides?, suppressed? })` in `overlayInstances: [...]` | [Instances](REFERENCE.md#instances) |
| Keep a setting out of the released game | `developmentOnly([...])` in any list of `definePackage`, `byProfile({ development, release })` for a value; `dsl build --profile release` builds the release build | [Build profiles](REFERENCE.md#build-profiles), section 11 |
| Give GS2 a secret, such as a sign-in provider's private key | `secret("APPLE_PRIVATE_KEY")` as the whole value; the DSL and the project hold the name only, and whoever deploys gives the value | [Secrets](REFERENCE.md#secrets), section 12 |
| Extend a dependency's type | `defineOverlayDomainType(name, dep.overlay(name), { properties?, actionPropertyTransforms?, ... })` | [Overlay types](REFERENCE.md#overlay-types) |
| List of structured elements | `defineInlineElement(name, { properties, elementKey?, ... })`, `PT.listOf(PT.inlineElement(schema))`, `inlineElementOf(Host, "listProp")` | [Inline elements](REFERENCE.md#inline-elements) |
| Configure a GS2 master data model | `defineMasterDataResource({ model: GS2.svc.Model, mount: T, bindings: {...}, children?, arrayChildren? })` | [Master data resources](REFERENCE.md#master-data-resources) |
| Change a setting of a dependency's namespace (its log, its notifications) | `overrideNamespace(dep.namespace("inbox"), { logSetting: { loggingNamespaceId: Bind.static("grn:...") } })` in `masterDataOverrides: [...]`; any setting but its `name`, its transaction settings, those it reads from rows, and those under `namespaces.<service>[].locked` of the surface, which gives the reason of each | [Overriding a dependency's namespace](REFERENCE.md#overriding-a-dependencys-namespace) |
| Keep dependents from changing a setting your package breaks without | `locked: { exchangeScript: { ja: "...", en: "..." } }` on the namespace's `defineMasterDataResource`, with the reason; lock nothing else | [Overriding a dependency's namespace](REFERENCE.md#overriding-a-dependencys-namespace) |
| Map GS2 user data to properties | `defineUserDataResource({ model: GS2.svc.Model, linkedMaster?, mount?, bindings: {...}, children? })` | [User data resources](REFERENCE.md#user-data-resources) |
| Field values | `Bind.*`, `Source.direct(T, "prop")`, `Source.parent(...)`, `transactionSettingV2()` | [Bindings](REFERENCE.md#bindings) |
| Actions of an action entry | `ActionProgram.transform(transform, [Arg...])`; a dependency's: `dep.transformProgram(name, { count: { kind: "domainProperty", source: Source.parent(Source.direct(T, "count")) } })` | [Action programs and arguments](REFERENCE.md#action-programs-and-arguments) |
| Add a dependency's transform to an inherited action property | `actionPropertyTransforms: prop => [{ targetProperty, mode: "append", ...dep.transformCall(name, { count: prop("price") }) }]`. One entry per property per overlay, whatever the mode | [Overlay types](REFERENCE.md#overlay-types) |
| Add several actions to one action property, some only to the rows that meet a condition | `{ targetProperty, mode: "append", calls: [{ when: [{ property: "kind", operator: "eq", value: "pity" }], ...dep.transformCall(name, args) }, { transform: Local, arguments: [...] }] }` | [Several calls on one property](REFERENCE.md#several-calls-on-one-property) |
| Give several types a SimpleInventory each | One function of the type that returns the item model, the inventory, the user data and the transforms | [User data resources](REFERENCE.md#user-data-resources) |
| A row of another package's type (a `ref<pkg:Type>` value) | Declare that package too, `instance(other.type("<Type>"), id, values)`, pass the row id | [A row of another package's type](REFERENCE.md#a-row-of-another-packages-type) |
| Produce GS2 actions from parameters | `defineActionTransform(name, { category, parameters, outputs })` + `OutputMap.*`; outputs built with `flatMap` or in a helper are typed `ActionTransformOutputSpec[]` | [Action transforms](REFERENCE.md#action-transforms) |
| A method that runs a GS2 action | `delegatedActions: { Method: { targetActionKey, targetResource } }` on the type, or `definePackage({ delegatedActions: [{ target, methodName, action: { targetActionKey, targetResource } }] })` | [Delegated actions](REFERENCE.md#delegated-actions) |
| Generated UI | `defineUiComponent(T, { items: [UiItem.label(...), UiItem.buttonAction(...)] })`, `UiSource.*`, `UiCond.*` | [UI components](REFERENCE.md#ui-components) |
| Enable a button by another type's row (the coins a player owns) | `UiItem.interactable("AffordableInteractable", UiCond.gte(UiSource.rowProp(inventory.type("Item"), "coin", "count"), UiSource.prop("price")))` | [Another type's row](REFERENCE.md#another-types-row) |
| Choose a UI item and its options | `label` shows text, `templateLabel` text around values, `countdown` the time left until a timestamp, `value` sends a typed value the game formats; a button never disables itself (add `interactable`). `{ name, description }` only label the item in GS2 Studio's editor; leave them out | [UI components](REFERENCE.md#ui-components), [Item options](REFERENCE.md#item-options) |
| Show every row in the game, in order | A UI component describes one row; the generated `<T>ListHandler` makes one instance of a prefab per row, in the order of `sort` (an overlay: the dependency's order unless it sets a `sort` other than id ascending) | [Rows in the game](REFERENCE.md#rows-in-the-game) |
| A button on a dependency's delegated action | `UiItem.buttonAction("ReceiveButton", "Receive", args, options)` (first check `types.<T>.uiComponents`, keyed by class name without the `<T>` prefix: a package may already ship the button); `args` takes only the names under `types.<T>.delegatedActions.Receive.parameters` of the surface and needs each `required: true` one, each mapped to a source, such as `{ count: UiSource.lit(1) }`; with none required it may be `undefined` | [Dependencies](REFERENCE.md#dependencies), [UI components](REFERENCE.md#ui-components) |
| A GS2-Script script | `script: Bind.static(luaScript({ constants: { NAME: value }, libs: [libLua], body: bodyLua }))` with `?raw` imports of `.lua` files; `luaLiteral(value)` for one value in Lua text | [GS2-Script (Lua)](REFERENCE.md#gs2-script-lua) |
| Code template | `codeTemplates: [{ outputFileName: "File.cs", templateSource: text }]` with a `?raw` import | [Code templates](REFERENCE.md#code-templates) |
| Tell the authors of dependent packages how to use yours | `usageNotes: text` with a `?raw` import of a `USAGE.md` | [Usage notes](REFERENCE.md#usage-notes) |
| Use another package of the project | `dependencyPackage(surface)`, `dependencies: { [dep.packageId]: spec }`; spec `"*"` (authored in the project), or for an installed package the spec the package that installed it declares, or for one only in `project-lock.json` the spec its entry gives (`"github:gs2io/gs2-studio-package"` for an official package) | [Dependencies](REFERENCE.md#dependencies) |

## 6. Common mistakes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `CLI_DSL_LOAD_FAILED` ... `imports X from "gs2-studio-dsl", which exports no value with that name` | A type imported as a value. | Use `import type` / `type X`. |
| `CLI_DSL_LOAD_FAILED` ... `which a DSL cannot import` | An import other than the published modules, relative `.ts`, `.json` or `?raw` files. | Remove it; inline the code or copy the file into the DSL directory. |
| `CLI_DSL_LOAD_FAILED` ... `luaScript: the marker "X" occurs 0 times in the libs and body` (or `2 times`), or `luaLiteral: ... which Lua cannot hold` | A `replace` marker missing from the Lua or written twice, or a constant's value Lua cannot hold as written (`undefined`, `NaN`, `null` in a list). | Fix the marker in the `.lua` file, or the value as the message says. |
| `CLI_DSL_PACKAGE_INVALID` ... `GS2.script.Script "<name>": GS2-Script would not load its script` | The Lua is not Lua 5.1 as GS2-Script reads it, or has `break` outside a loop or `...` outside a vararg function. | Fix the Lua at the line the message prints. The line counts in the script as deployed: the constants' lines (a long table takes a line per entry), then the libs, then the body. |
| `CLI_DSL_LOAD_FAILED` ... `secret: "x" is not a secret's name` | `secret(...)` was given something other than a name of capital letters, digits and `_`, perhaps the value itself. | Write a name, such as `secret("APPLE_PRIVATE_KEY")`; the value is given when deploying (section 12). |
| `[error] ... holds a secret's reference inside a longer text or with a name GS2 does not take` | A `secret(...)` joined to other text, such as in a template string or a Lua constant. | Make the property's whole value `secret("NAME")`; put the whole text into the secret when GS2 needs more around it. |
| `CLI_SECRET_REQUIRED` from `deploy up`, `deploy sync` or `sync` | GS2 holds no value of a secret yet, and none was given. Nothing was sent. | Ask the user to give the values the message names (section 12); never make one up. |
| `CLI_DSL_LOAD_FAILED` ... `dependency surface: no type named "X"` (or `no property`, `no ActionTransform`) | The name is not in the surface file, or the surface is stale. | Rerun `dsl surfaces`; use a published name. |
| `tsc`: `... is not assignable to parameter of type 'never'` on `dep.transformCall` / `dep.transformProgram`, or `CLI_DSL_LOAD_FAILED` ... `publishes no parameters of ActionTransform` | The surface file was written by a GS2 Studio that did not publish transform signatures. | Rerun `dsl surfaces` (and `dsl build` of a dependency you author). |
| `tsc`: `... is not assignable to parameter of type 'never'` on `dep.namespace`, or `CLI_DSL_LOAD_FAILED` ... `publishes no namespaces` | The surface file was written by a GS2 Studio that did not publish namespaces. | Rerun `dsl surfaces`. |
| `tsc`: `Object literal may only specify known properties` in a `transformCall` argument, or `ActionTransform "X" has no parameter "y"` / `needs the required parameter "z"` | A wrong or missing parameter name. The message lists the parameters. | Use the names under `actionTransformSignatures.X.parameters` of the surface. |
| `CLI_DSL_EXPORT_INVALID` | Zero or several built packages exported. | Export exactly one `definePackage({...})` or `.build()` result. |
| `{"kind":"domainTypeDefinitionNotRegistered",...}`, `{"kind":"invalidInstanceType",...}`, `{"kind":"uiComponentTargetTypeUnknown",...}` | A definition used (in a mount or binding, a row, a UI component) without being listed in `domainTypes: [...]`. | Include it in `definePackage({ domainTypes: [...] })`. |
| `{"kind":"reservedPropertyName",...}` | A property named `id`. | Rename it; `id` exists already. |
| `tsc`: `Type '"x"' is not assignable to type '"a" \| "b" \| ...'`, `Argument of type '"x"' is not assignable to parameter of type '"a" \| "b" \| ...'` or `'x' does not exist in type ...`, on the name | A property name the type does not have: misspelled, or left behind by a rename. The message lists the names it has. | Use one of them; after a rename, the new name. |
| `<where>: "x" is not a property of "T" (properties: ...)` | The same, in a name `tsc` could not check, or a build run without `tsc`. One line per place. | Use one of the listed names. |
| `tsc`: `Type '{ ...; arguments: readonly DomainTypeTransformArgumentDef<"x">[]; ... }' is not assignable to type 'OverlayActionPropertyTransformDef<...>'`, on the `{` of an `actionPropertyTransforms` entry | A wrong property name in a `{ kind: "domainProperty", propertyName: "x" }` argument of that entry's `dep.transformCall(...)`: `tsc` cannot point inside the call. | Fix `"x"` in that entry's arguments; write them as `prop("x")` in `actionPropertyTransforms: prop => [...]`, which reports the name itself. |
| `tsc`: `Type '(prop: ...) => ...' is not assignable to type ...` on `actionPropertyTransforms` | A wrong value in an entry of `actionPropertyTransforms: prop => [...]` other than a `prop("x")` name, such as `targetProperty` or `mode`. The last line of the message names it. | Fix that value. |
| `tsc`: `Argument of type '"x"' is not assignable to parameter of type 'never'` on `UiSource.prop("x")` | A UI helper written in a variable, a helper function or a `...` spread instead of directly in `defineUiComponent`'s `items`, where no type gives the names. | Write it directly in `items`, or annotate the helper's return type or the variable with the component's names: `UiItemSpec<PropertyNameOf<typeof T>>`, `UiConditionSpec<...>`, `UiValueSourceSpec<...>`. A helper generic in the name passes it as the type argument: `UiItem.label<N>(className, UiSource.prop(name))`. |
| `{"kind":"uiComponentUnknownDelegatedAction",...}` | `UiItem.buttonAction` names a method the target lacks. | Register the delegated action on that type. |
| `{"kind":"duplicateUiComponentClassName",...}` | Two items of the same type share a class name. | Make class names unique per type. |
| `{"kind":"uiComponentTemplateLabelKeyMismatch",...}` | `{key}` placeholders and `sources` keys differ. | Make them match one to one. |
| `{"kind":"uiComponentTemplateLabelLocaleInvalid",...,"issue":{...}}` | A template per locale with no locale, a tag that is no BCP 47 locale, one locale twice, or empty text (`issue.kind`). | Fix that locale or text. |
| `{"kind":"uiComponentTemplateLabelLocalePlaceholderMissing",...,"locale":"en","key":"count"}` | `locale`'s template leaves out `{key}`, which another locale's template uses. | Write `{key}` in that locale's template too. |
| `{"kind":"singleEntryInstanceIdMismatch",...,"expectedId":"..."}` | Wrong row id on a single-entry type. | Use `expectedId`. |
| `{"kind":"uiComponentForeignRowSingleEntryIdMismatch",...,"expectedId":"..."}` | A `UiSource.rowProp` names another row of a single-entry type than its one row, which is the only row its Handler holds. | Use `expectedId` (`types.<Type>.singleEntryRowId` of the surface). |
| `{"kind":"invalidCompositeKey","reason":"unsupportedMemberBindingHint",...}` | A key member without `masterData` / `assetDelivery`. | Add the hint. |
| `{"kind":"invalidSortKey","reason":"notRequired",...}` | Sorting by an optional property. | Make it `.required()` or sort by `"id"`. |
| `{"kind":"invalidBindingValue",...}` | A binding kind the resource does not accept (for example `Bind.resourceKey()` on user data), a malformed directive, or an inline schema used twice. | Read `context`; use an accepted kind. |
| `{"kind":"unresolvedResourceRef",...}` | A `resource`, `linkedMaster`, `resourceLink` or `mountedResource` handle names a resource never included in the package's `masterDataResources` / `userDataResources` trees. | Include the resource in `masterDataResources`, `userDataResources`, `children`, or `arrayChildren`. |
| `{"kind":"resourceDefinitionAttachedTwice",...}` | One resource definition included in two places (two `children` lists, or a root and a child). | Make a second definition with its own `defineMasterDataResource` / `defineUserDataResource`. |
| `{"kind":"unresolvedParentBinding",...}` | `Source.parent(...)` on a root resource. | Use `Source.direct(...)`, or move the resource under a parent. |
| `CLI_DSL_LEDGER_MISSING` | First build without `--write-ledger`. | Add `--write-ledger`. |
| `CLI_DSL_LEDGER_MISMATCH` ... `random token ... is missing from the ledger; new entry ...`, and no token is "not current" | You added something. | Check the tokens, then rebuild with `--write-ledger`, which records the entries shown; do not add them by hand. |
| `CLI_DSL_LEDGER_MISMATCH` ... `looks like a rename: ... move its id "<id>" from "<old>" to "<new>"` | You renamed something, or changed a row id. | If you renamed it, move the id as the line says (a changed composite-key row id: first check it against the composite key rule) and rebuild without `--write-ledger`. Only if you removed it and added another: move the old token and its id to `retired`, then rebuild with `--write-ledger`. |
| `CLI_DSL_LEDGER_MISMATCH` ... `is not current; move it to retired` | You renamed or removed something, or changed a row id. | A changed composite-key row id: first check it against the composite key rule. Renamed: move the old token's id to the new token. Removed: move token and id to `retired`. Then rebuild without `--write-ledger`. |
| `CLI_DSL_LEDGER_INVALID` ... `not canonical` | The ledger's key order, entry order, indentation or final newline differs from what GS2 Studio writes. | Restore that form (section 4). |
| `CLI_DSL_VALIDATION_FAILED` ... `No master data resource binds this property.` | A `.masterData()` property no resource binds. | Bind it with `Bind.domainProperty(Source.direct(T, "prop"))` in a resource mounted on `T`, or remove the hint. |
| `CLI_DSL_VALIDATION_FAILED` ... `No user data resource binds this property.` | A `.userData()` property no resource binds. | Bind it in a user data resource (`Bind.domainProperty` / `Bind.domainProperties` with `Source.direct(T, "prop")`), or remove the hint. |
| `CLI_DSL_VALIDATION_FAILED` ... `No Handler is generated for the target domain model` | A UI component on a type that gets no Handler (`generatedHandlers: []` in its surface). | Mount the type with a user data resource or a master data resource of a model other than a namespace, or remove the component. |
| `CLI_DSL_VALIDATION_FAILED` ... `the condition cannot read a value of another domain model's row` | A `UiSource.rowProp` of a type that gets no Handler. | Read a type whose `generatedHandlers` is not `[]`, or remove the item. |
| `CLI_DSL_VALIDATION_FAILED` ... `instance ids that no longer match their composite-key values` | Row ids not composed from key values in property-id order. | Give each named row's `instance(...)` the id after `→`. If the line says rows would share an id, first change those rows' key values so each composes an id of its own. |
| `CLI_DSL_DEPENDENCY_NOT_INSTALLED` | `dependencies` names a package the project lacks. | A package authored in the project: build it with `dsl build` first. Another package: add it in GS2 Studio. |
| `CLI_DSL_PACKAGE_INVALID` ... `Invalid GitHub dependency spec: github:<owner>/<repo>/<dir>` | A subdirectory in a GitHub spec. | Use `github:<owner>/<repo>`; the project's lock records the directory. |
| `CLI_DSL_DEPENDENCY_SPEC_MISMATCH` | `dependencies` gives an installed package a spec that names another source than the one the project installed it from, such as `"*"`. | Declare it with the spec the message prints, then build again. |
| `CLI_DSL_VALIDATION_FAILED` ... `the parent <resource> resource has no row` ... `Add a row of "T"` | Rows of a dependency's type sit under a GS2 resource made from rows of `T`, which nobody authored. | Add a row of `T` with `instance(dep.type("T"), id, values)` and point your rows at it (the property of your rows that refers to it). |
| `... is a dependency whose own definitions the DSL cannot change, so the findings in them are fixed through the dependency that brings it in: ...` | A defect in the dependency's own definitions, not of this DSL; said once for the package. A finding about rows (rows to add, a row's values) is fixed in this DSL and is not covered by it. | If the message says to remove the dependency `"X"` from the DSL and the package does not need X, remove it and what refers to it. Otherwise tell the user: the project's owner updates or removes the dependency in GS2 Studio, as the message says. |
| A successful build prints `[warning] ... No master data is registered for domain model "T"` | A dependency's GS2 resource needs rows of `T` from the project; it is not deployed without them. | Add the row the message names, `instance(dep.type("T"), id, values)`, with the values it names, and build again. `dep.type("<Type>")` means the message names no type `dep.type()` takes: for an inline schema, add elements to the host type's list property with `dep.inlineElements(...)`; for an unresolved type, find it in the surfaces. |
| A successful build prints `[error] ... the required arguments (...) of action transform ... have no value for row "r"` | An `actionPropertyTransforms` argument reads a property row `r` has no value for. | Give the row the value; for a row a dependency ships, use `overlayInstance(type, "r", { overrides })`. |
| `... reads the property "p", whose actions another action transform of this type ... adds or replaces` | An `actionPropertyTransforms` argument reads an action property another transform of the type changes; it would get the row's actions without that transform's. | Read another property, or attach one transform of this package that does both ([Overlay types](REFERENCE.md#overlay-types)). |
| `CLI_DSL_VALIDATION_FAILED` ... `is not a UTC ISO 8601 timestamp` | A `PT.timestamp()` value in another form, such as with an offset (`+09:00`). The message says `In package "<your package>"` when the row is yours, even of a dependency's type. | Write it in UTC with `Z`, such as `"2026-11-30T15:00:00Z"`, in that `instance(...)` (see [Property types](REFERENCE.md#property-types)). |
| A UI item of a property you added shows nothing (or `0`) in the game | The property has no binding hint, so the client never gets its value. | Give it `.assetDelivery()`. |

## 7. Minimal complete example

A package with one type, a master data resource tree, a user data resource, a UI component and two action transforms.
It builds with `dsl build` as shown in the workflow.

```ts
import {
  Bind,
  defineActionTransform,
  defineDomainType,
  defineMasterDataResource,
  definePackage,
  defineUiComponent,
  defineUserDataResource,
  type LocalizedDisplay,
  OutputMap,
  PT,
  Source,
  UiCond,
  UiItem,
  UiSource,
} from "gs2-studio-dsl";
import { GS2 } from "gs2-studio-dsl/gs2";

function text(label: string, description: string): LocalizedDisplay {
  return { en: { label, description } };
}

const Item = defineDomainType("Item", {
  properties: {
    count: PT.int64().userData().required(),
  },
  localizedDisplay: text("Item", "An item a player can own."),
  localizedProperties: {
    id: text("ID", "Identifies the item."),
    count: text("Owned quantity", "How many of the item the player owns."),
  },
});

const SimpleItemModel = defineMasterDataResource({
  model: GS2.inventory.SimpleItemModel,
  mount: Item,
  bindings: {
    name: Bind.domainProperty(Source.direct(Item, "id")),
  },
});

const AcquireItem = defineActionTransform("AcquireItem", {
  category: "acquire",
  parameters: {
    itemName: { type: PT.ref(Item) },
    count: { type: PT.int32() },
  },
  outputs: [
    {
      kind: "direct",
      actionName: "Gs2Inventory:AcquireSimpleItemsByUserId",
      resource: SimpleItemModel,
      parameterMappings: {
        namespaceName: OutputMap.resourceKey(),
        inventoryName: OutputMap.resourceKey(),
        userId: OutputMap.placeholder("#{userId}"),
        "acquireCounts[0].itemName": OutputMap.parameter("itemName"),
        "acquireCounts[0].count": OutputMap.parameter("count"),
      },
    },
  ],
});

const ConsumeItem = defineActionTransform("ConsumeItem", {
  category: "consume",
  parameters: {
    itemName: { type: PT.ref(Item) },
    count: { type: PT.int32() },
  },
  outputs: [
    {
      kind: "direct",
      actionName: "Gs2Inventory:ConsumeSimpleItemsByUserId",
      resource: SimpleItemModel,
      parameterMappings: {
        namespaceName: OutputMap.resourceKey(),
        inventoryName: OutputMap.resourceKey(),
        userId: OutputMap.placeholder("#{userId}"),
        "consumeCounts[0].itemName": OutputMap.parameter("itemName"),
        "consumeCounts[0].count": OutputMap.parameter("count"),
      },
    },
  ],
});

export const exampleInventory = definePackage({
  id: "example-inventory",
  version: "0.0.1",
  display: text("Items", "Tracks the items a player owns."),
  domainTypes: [Item],
  masterDataResources: [
    defineMasterDataResource({
      model: GS2.inventory.Namespace,
      bindings: {
        name: Bind.static("Inventory"),
      },
      children: [
        defineMasterDataResource({
          model: GS2.inventory.SimpleInventoryModel,
          bindings: {
            name: Bind.static("Inventory"),
          },
          arrayChildren: {
            simpleItemModels: [SimpleItemModel],
          },
        }),
      ],
    }),
  ],
  userDataResources: [
    defineUserDataResource({
      model: GS2.inventory.SimpleItem,
      linkedMaster: SimpleItemModel,
      bindings: {
        count: Bind.domainProperties([Source.direct(Item, "count")]),
        itemName: Bind.skip(),
        userId: Bind.skip(),
      },
    }),
  ],
  uiComponents: [
    defineUiComponent(Item, {
      items: [
        UiItem.templateLabel("StockLabel", "{id} x{count}", {
          id: UiSource.prop("id"),
          count: UiSource.prop("count"),
        }),
        UiItem.value("CountValue", UiSource.prop("count")),
        UiItem.interactable(
          "OwnedInteractable",
          UiCond.gt(UiSource.prop("count"), UiSource.lit(0))
        ),
      ],
    }),
  ],
  actionTransforms: [AcquireItem, ConsumeItem],
});
```

Its `id-ledger.json` after the first `dsl build --write-ledger`:

```json
{
  "schemaVersion": 1,
  "retired": {},
  "random": {
    "property:Item.count": "prop_1DQWSQS8AC837BT0EWF1439PFW",
    "transform:AcquireItem": "at_0XAMJJD9WX8S0TR71Z8KMQ8V80",
    "transform:ConsumeItem": "at_1YA7MG1XJH88XT3P4Z6JF09ZVW",
    "type:Item": "dt_20QRK0BTMW89TAWPHGNYFXNYJ5"
  },
  "deterministicOverrides": {}
}
```

For dependencies, overlays, delegated actions and code templates, read the `example-gift-shop` sections of
[REFERENCE.md](REFERENCE.md#dependencies). For an overlay that appends a dependency's transform to an inherited action
property with `dep.transformCall`, read `example-gift-sale` in [Overlay types](REFERENCE.md#overlay-types).

## 8. The game's GS2 client credentials

The game signs in to GS2 with a client ID and a client secret. Take them from the project.

- They are the outputs `ApplicationClientId` and `ApplicationClientSecret` of the GS2-Deploy stack `Default`, which GS2
  creates with every project (some projects name them `ClientID` and `ClientSecret`, which GS2 Studio also reads). The
  client has ApplicationAccess permission and is made to be embedded in the game, so the two values are low-sensitivity.
- Never create a GS2-Identifier user or client for the game, and never put the developer's GS2 sign-in (email,
  password, credentials file) or any other management credential into the game.
  - The one exception is a user a package's usage notes (`surfaces/<packageId>.md`) tell you to create, such as the
    user a version check signs a passing player in as. Create it as those notes say, with no security policy and no
    client.
- In Unity, they go into a `Gs2Environment` asset (Create > Game Server Services > Core > Environment) with `region`,
  `clientId`, `clientSecret` and `name`. `Gs2ClientHolder` lists the asset under Environments, and its Active
  Environment Name must equal the asset's `name` field, not its file name.
- `"<GS2 Studio>" deploy unity-environment --unity-project <unity>` writes them into
  `Assets/GS2Studio/Gs2Environment.asset` (environment name `GS2Studio`) without printing them; pass `--project` and
  `--region`. It signs in with the developer's account only to read them, with the sign-in the user saved by running
  `"<GS2 Studio>" login` in their own terminal (your shell cannot answer its password prompt: ask the user to run it);
  only the two output values go into the game. `deploy outputs --stack Default` prints them; do not run it where the
  terminal is recorded or shared.
- `deploy outputs` prints one `Name=Value` line per output, and `--name <output>` prints that output's line alone, still
  as `Name=Value`. A script that needs the value takes what follows the first `=`.

## 9. Changes after a deploy

- A deploy that changes master data (rows, rewards, costs, schedules) does not reach every player at once: GS2 caches
  master data for up to 5 minutes. A request served by a node without the cache gets the new data right away, so a
  player can see the new and the old values alternate for a few minutes.
- When you check a change in the game, wait about 5 minutes before deciding it did not apply. Do not deploy again or
  change the DSL because a new value has not shown up yet.
- A game that reads all its master data at sign-in (`LoadMasterDataAsync`, in the Unity guide's "Scripts that call the
  GS2 SDK") keeps what it read until it reads again: check a change after signing in again, more than 5 minutes after
  the deploy.
- `assetDelivery` values (such as display names) do not come from GS2: `codegen unity` writes them into assets of the
  Unity project, and players get them in a new build of the game. A deploy does not change them.
- A value that both paths carry, such as a cost that a UI item shows (`assetDelivery`) and that a transform argument
  sends to GS2, changes in the game only when you both deploy and run `codegen unity`. After only one of them, the
  game shows one value and GS2 applies the other.
- For a live game that must switch master data at a set moment for every player, GS2-Distributor fixes the master
  data each request reads to the content at a given time: the developer's server signs that time with
  `SignFreezeMasterDataTimestamp`, and the game passes the signed time to `FreezeMasterDataBySignedTimestamp`, which
  returns a `Gs2Domain` that attaches the fixed version to every request it sends. Suggest it when the user needs
  updates to take effect at a precise time; it needs a server that holds the signing key, so do not add it on your own.
  See https://docs.gs2.io/ja/api_reference/distributor/sdk/#signfreezemasterdatatimestamp and
  https://docs.gs2.io/ja/api_reference/distributor/game_engine/#freezemasterdatabysignedtimestamp. When you build it:
  - Fix the master data after the version check (`foundation-liveops-version`), not before: once fixed, the version
    check also reads the version rows (an `EmbeddedVersion` row's error version, for example) as of the fixed time,
    so raising an error version would not stop older builds.
  - The generated handlers and Binders send through the `Gs2Domain` of `Gs2ClientHolder`, which the call does not
    change: it returns a new `Gs2Domain`. To fix what they read as well, copy the returned domain's
    `Super.DefaultContextStack` to both `Super.DefaultContextStack` and `Connection.RestSession.DefaultContextStack` of
    the holder's `Gs2Domain`. The SDK keeps the version check's proof in `Super.DefaultContextStack`, which a request
    sends in place of the connection's; the fixed context still carries that proof.
  - Deliver the signed time with content the game downloads (such as Addressables), not inside the build: a new
    signature then reaches players without an update of the game.
  - The fixed time applies to GS2-Script too: a request runs the version of each script deployed before that time.

## 10. GS2-Script (Lua)

Read [GS2-Script (Lua)](REFERENCE.md#gs2-script-lua) before you write or change a script.

- Write each script's Lua in `.lua` files beside the DSL, import them with `?raw`, and bind `script` to
  `luaScript({ constants, libs, body })`. Pass every name and value the DSL also uses (namespace names, rate model names,
  limits) as `constants`, never by string concatenation, template strings or `.replace`. Use `replace` only for Lua text
  the DSL computes whole.
- Give the script namespace `transactionSettingV2()`, and the namespace whose script setting runs the script too. Wire the
  script with `scriptSetting({ triggerScriptId: scriptGrn(namespaceName, scriptName) })`.
- A script that runs before an action sets `result = { permit = true }` or `{ permit = false }`. Never put `rate` in an
  exchange script's result: it multiplies what the exchange gives.
- Such a script runs before the action on every model of its namespace: every rate model of an exchange namespace, every
  display item of a showcase. Let through first what it does not guard (`args.rateModel.name`,
  `args.displayItem.displayItemId`).
- When a read the decision needs fails with anything but 404, end with `fail(response.statusCode, response.errorMessage)`,
  not `permit = false`: a refusal tells the game the request is not allowed, a failure lets it try again.
- Change the player's own data that the game shows (items, currency, stamina) with
  `transaction.execute({ consumeActions, acquireActions })` and
  `transaction.service('<service>').<consume|acquire>.<method>(...)`: the game's SDK applies to its cache only the results
  of the script's transaction. A direct `gs2('<service>')` write (a mutex, a write whose result the script branches on,
  another player's data) reaches the game only when it reads again. Verify actions alone are dropped: a script that only
  checks reads the data and decides `permit` itself.
- When two requests of one player at once must not both pass, take a GS2-Lock mutex: `gs2('lock').lock_by_user_id` with
  `util.uuid().result` as `transactionId` and a `ttl` in seconds (409: another request holds it), and a
  `GS2.lock.Namespace` in the package. Keep it only when the script permits (the `ttl` ends it); release it
  (`unlock_by_user_id`) before refusing or `fail`, or it refuses the player's next request until it expires.
- `util.json_to_table` and the other `util` functions return `{ isError, statusCode, errorMessage, result }`: read
  `result` after checking `isError`. `args.config` is a list of `{ key, value }` entries: find one with `ipairs`.
- GS2-Script is Lua 5.1 (gopher-lua) with `goto`; `error`, `assert`, `pcall`, `select`, `unpack` and `require` are `nil`.
  `dsl build` refuses a script GS2-Script would not load, and `project check` reports one in any package of the project.

## 11. Development-only settings and the release build

A game often needs settings only while it is developed: a debug grant testers use, a store that accepts fake receipts,
a test currency, a sign-in setting for a test account. Keep them in the DSL and build them out of the released game;
never delete them or hand-edit values before a release, and never move their ledger entries to `retired` for it.

- `developmentOnly([...])` holds what exists only in the development build. Spread it into any list of
  `definePackage({ ... })`: `domainTypes`, `instances`, `overlayInstances`, `masterDataResources`,
  `masterDataOverrides`, `userDataResources`, `actionTransforms`, `delegatedActions`, `uiComponents`, `codeTemplates`; or into a list value of a row, such as the
  elements of an inline element list.
- `byProfile({ development, release })` chooses a value per build, such as a sign-in setting or a schedule.
- `dsl build --profile release` builds the release build; without `--profile`, or with `--profile development`, the
  development build. `sync --release` (and `sync` against a release environment of `deploy-environments.json`, which
  `"<GS2 Studio>" guide` section 9 describes) builds the
  release build.

```ts
const LoginBonus = defineDomainType("LoginBonus", {
  properties: {
    coins: PT.int32().assetDelivery().required(),
  },
  localizedDisplay: text("Login bonus", "Coins a player gets for signing in."),
  localizedProperties: {
    id: text("ID", "Identifies the bonus."),
    coins: text("Coins", "How many coins the bonus gives."),
  },
});

// Testers use it while the game is developed; the released game has no such type.
const DebugGrant = defineDomainType("DebugGrant", {
  properties: {
    coins: PT.int32().assetDelivery().required(),
  },
  localizedDisplay: text("Debug grant", "Coins a tester takes from the debug menu."),
  localizedProperties: {
    id: text("ID", "Identifies the grant."),
    coins: text("Coins", "How many coins the grant gives."),
  },
});

export const buildProfiles = definePackage({
  id: "example-build-profiles",
  version: "0.0.1",
  display: text("Build profiles", "A package with settings only its development build has."),
  domainTypes: [LoginBonus, ...developmentOnly([DebugGrant])],
  instances: [
    // The development build gives testers a larger bonus; the release build gives players the real one.
    instance(LoginBonus, "daily", { coins: byProfile({ development: 1000, release: 10 }) }),
    ...developmentOnly([instance(DebugGrant, "tester", { coins: 100000 })]),
  ],
});
```

The same two functions keep a dependency's settings out of the release build, in `overlayInstances`:

- A store that accepts fake receipts while the game is developed: `overlayInstance(currency.type("CurrencyStore"),
  "currencystore", { overrides: { enableFakeReceipt: byProfile({ development: "Accept", release: "Reject" }) } })`,
  where `currency` is `dependencyPackage(...)` of `foundation-economy-currency`'s surface. Its `appleAppStoreBundleId`,
  `googlePlayPackageName` and `googlePlayPublicKey` hold the stores' settings, which the release build needs when the
  game sells store products.
- The test currency `micro-shop-currency` ships: `overlayInstance(shop.type("CurrencyType"), "XXX", { suppressed:
  byProfile({ development: false, release: true }) })`, and in each product row the `XXX` price as
  `prices: [{ currencyType: "JPY", price: 120 }, ...developmentOnly([{ currencyType: "XXX", price: 1 }])]`: a price
  in a currency type the release build leaves out keeps the release build from being sent.
- A sign-in setting whose values differ, such as `foundation-core-identity`'s `TakeOverSetting` rows `apple` and
  `google`, which ship `"dummy"` placeholders: override every field that holds one, in the release build at least
  (`clientId`, for `google` also `clientSecret`, and for `apple` also `appleTeamId`, `appleKeyId` and
  `applePrivateKeyPem`; from version 0.0.6 of the package `doneEndpointUrl` ships empty, before it was a placeholder
  too), such as `overlayInstance(identity.type("TakeOverSetting"), "google", { overrides: { clientId:
  byProfile({ development: "<development client id>", release: "<release client id>" }), ... } })`; the release checks
  refuse a placeholder left in any of them. `clientSecret` and `applePrivateKeyPem` are secrets: give them
  `secret("<NAME>")` (section 12), never the value, which the release checks warn about. Suppress the row
  (`{ suppressed: true }`) of a sign-in the game does not offer.

Rules:

- The release build may leave elements out and change values, nothing else: it must not build an element the
  development build does not, rename one, change a row id, or declare other `dependencies`. `dsl build` builds both on
  every build and refuses such a DSL (`CLI_DSL_PROFILE_MISMATCH`), whichever `--profile` it was given.
- A release element must not use a development-only one (a row of a development-only type, a transform the release
  build leaves out). The development build already fails on it, naming the release profile.
- Declare development-only resources after the other resources of the same GS2 model: a resource's id follows the order
  resources of its model are declared in, and `dsl build` refuses a development-only one declared before another.
  Moving a resource a project already built gives the resources of its model declared after its old place new ids: the
  deploy templates keep their content (only the order of some lists changes), and the generated code's internal names
  change, so build both profiles and generate the code again.
- One `id-ledger.json` serves both builds: it records the elements of the development build, and a release build
  neither needs nor retires the development-only ones. `--write-ledger` under either profile records what the development build lacks, which holds every
  element of both.
- `dsl build` records in `<project>/build-profile.json` which profile each package was last built with, and the files that
  build saved. `project check --release`, `deploy generate --release`, `deploy up --release`, `deploy sync --release` and
  `sync --release` refuse a package last built with its development profile, and one whose files changed since its
  recorded build. Commit the file with the project: with a release environment in `deploy-environments.json` they also
  refuse a package nothing records.
- The project, its deploy templates, the `dependency-surface.json` beside the ledger and the generated Unity code follow
  the build: after a
  release build, the generated code has no class for a development-only type, and the next development build brings the
  same files back with the same GUIDs. Game code and scenes that use a development-only class must stay out of the
  released game; the release build of the game does not compile with them. Keep such code behind a scripting define
  symbol, and set the symbol in the Unity project's Player Settings, which the Editor compiles with too, while the
  project holds the release build's code.
- Build every DSL of a project with the same profile: a DSL that depends on another reads its dependency surface, which
  lists only what that package's last build holds.

Test data on a development GS2 project is not a development-only setting. To give a test player items, currency or
experience, run `"<GS2 Studio>" dev seed` (see `"<GS2 Studio>" guide`), which runs an acquire action with the developer's
account; do not add a debug exchange or grant to the DSL for it. Add development-only elements only for what the game
itself does during development, such as a debug menu testers use.

## 12. Secrets

A value that must not be read by whoever can read the project, such as a sign-in provider's private key or client
secret, stays out of the DSL: write `secret("<NAME>")` where the value goes, for example
`overlayInstance(identity.type("TakeOverSetting"), "apple", { overrides: { applePrivateKeyPem:
secret("APPLE_PRIVATE_KEY"), ... } })`. The project's files, the deploy templates and the generated code then hold the
name only, and GS2 gets the value from whoever deploys.

MUST:

- Use `secret(...)` for every such value. A plain string, `Bind.static("<value>")`, a `?raw` or `.json` import and a Lua
  constant all save the value in the project as plain text.
- Make it the whole value of a string property or of a `Bind.static(...)`: not joined to other text, and not in a
  script.
- Name it with capital letters, digits and `_`, starting with a letter. Rows and packages that use the same name get
  the same value in one deploy, so give different values different names.
- Give it only to properties GS2 reads (`.masterData()`). A property the client shows or uses (`.assetDelivery()`)
  gets the reference as text, not the value.
- Tell the user which secrets a deploy needs, by name, and what each one is.

MUST NOT:

- Ask the user to paste a value into the conversation, or read, print or write one yourself, the secrets file and the
  `GS2_SECRET_...` variables included.
- Put a made-up or placeholder value in to get a deploy through; stop and tell the user what is missing.
- Use `secret(...)` for what is no secret (client IDs, team IDs, URLs, public keys): those stay readable in the DSL.

The user gives the values when deploying, in one of these ways:

- In the environment of the command: `GS2_SECRET_<NAME>`, such as `GS2_SECRET_APPLE_PRIVATE_KEY`.
- In a JSON file `{ "<NAME>": "<value>" }` outside the project and the DSL directory, readable by the user only (mode
  600), whose path goes to `--secrets-file` or `GS2_SECRETS_FILE`. You may pass its path; do not open it.
- In GS2 Studio's deploy review, under Secrets, typed or loaded from a file.

GS2 keeps the values of a stack's last successful deploy, so later deploys need none, and you can run them yourself.
Another GS2 project, such as the one players use, holds none until its first deploy: give it its own values under the
same names, without `byProfile`. To replace a value, the user gives the new one in the next deploy, which sends the stack even
when nothing else changed. A sandbox gets `dummy` for every secret, never a value.

When you find a secret already written in the DSL or the project, replace it with `secret(...)` and tell the user:
taking it out does not take it out of the version control history, so they should have it reissued.
