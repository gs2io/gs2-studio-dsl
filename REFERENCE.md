# gs2-studio-dsl reference

The syntax reference of the GS2 Studio package DSL: every name `gs2-studio-dsl` and `gs2-studio-dsl/gs2` export, what
each member records, and the rules GS2 Studio applies when it builds the package. The code samples are parts of
example packages (such as `example-inventory`, `example-heroes`, `example-gift-shop`, `example-gift-sale` and
`example-build-profiles`). Before this
package is published, each example is type-checked against these declarations and built with `dsl build` into one
project, which then passes `project check`.

If you are an LLM coding agent, read [LLM.md](LLM.md) first.

## Contents

1. [Concepts](#concepts)
2. [Modules and imports](#modules-and-imports)
3. [Packages](#packages)
4. [Domain types](#domain-types)
5. [Properties](#properties)
6. [Keys and identity](#keys-and-identity)
7. [Instances](#instances)
8. [Overlay types](#overlay-types)
9. [Inline elements](#inline-elements)
10. [The GS2 catalog](#the-gs2-catalog)
11. [Master data resources](#master-data-resources)
12. [User data resources](#user-data-resources)
13. [Bindings](#bindings)
14. [GS2-Script (Lua)](#gs2-script-lua)
15. [Action programs and arguments](#action-programs-and-arguments)
16. [Action transforms](#action-transforms)
17. [Delegated actions](#delegated-actions)
18. [UI components](#ui-components)
19. [Code templates](#code-templates)
20. [Usage notes](#usage-notes)
21. [Dependencies](#dependencies)
22. [The id ledger](#the-id-ledger)
23. [Building with dsl build](#building-with-dsl-build)
24. [Build profiles](#build-profiles)
25. [Secrets](#secrets)
26. [Validation error kinds](#validation-error-kinds)
27. [Exported types](#exported-types)

## Concepts

| Term | Meaning |
| --- | --- |
| Package | What one DSL entry builds: `definePackage({ id, version, ... }).build()`. GS2 Studio writes it into a project as package files. |
| Domain type | A named record type of the game (`Item`, `Hero`), declared with `defineDomainType`. Every domain type has the reserved property `id`. |
| Property | A typed field of a domain type, with a binding hint and a requirement. |
| Instance (row) | One record of a domain type, authored with `instance(...)`. Its `id` is the row id. |
| Binding hint | Where a property's value comes from: GS2 master data, GS2 user data, asset delivery, or none. |
| Master data resource | A GS2 master data model (`GS2.inventory.SimpleItemModel`) declared with `defineMasterDataResource` and how its fields are filled from domain types. |
| User data resource | A GS2 per-player model (`GS2.inventory.SimpleItem`) declared with `defineUserDataResource` and how its fields map to domain type properties. |
| Binding | The value source of one GS2 field: a fixed value, a property, a placeholder, ... (`Bind.*`). |
| Action transform | A named, parameterized recipe declared with `defineActionTransform` that produces GS2 transaction actions (`Gs2Inventory:AcquireSimpleItemsByUserId`). |
| Delegated action | A method on a domain type that calls a GS2 action of one of the package's resources. |
| UI component | Generated Unity UI bindings declared with `defineUiComponent` for a domain type's properties and actions. |
| Overlay type | A local declaration (`defineOverlayDomainType`) that extends a type of a dependency: it adds properties and settings to the dependency's type. |
| Dependency surface | A JSON file that lists what a package publishes (types, property ids, transforms, resources) by name. |
| Id ledger | `id-ledger.json`: the generated ids of the package, kept so they stay the same from one build to the next. |

Names are what you write; ids are what GS2 Studio stores. Domain types, properties and action transforms get ids
(`dt_...`, `prop_...`, `at_...`) the first time they are built, and the ledger keeps them. Renaming something in the DSL
does not keep its id unless you move its ledger entry (see [The id ledger](#the-id-ledger)).

Naming rules the build enforces:

| Name | Rule |
| --- | --- |
| Package id | Segments of letters, digits, `_` and `-` joined by `/`, optionally starting with `@`. |
| Domain type name, inline element name | PascalCase: `^[A-Z][a-zA-Z0-9]*$`, at most 100 characters. |
| Property name | camelCase: `^[a-z][a-zA-Z0-9]*$`, at most 100 characters. `id` is reserved. |
| Instance id | Letters, digits, `_`, `.` and `-`, at most 128 characters (`instanceIdTooLong`), also a composite-key id no resource sends. A resource that binds `id` to a GS2 name sends the row id as that name, such as a GS2 model name. The GS2 field it is bound to may take fewer characters (a Lottery prize id takes at most 36); deploy reports that. |
| UI component class name | PascalCase. |

## Modules and imports

GS2 Studio evaluates the entry file with Node's own loader after removing the TypeScript types. It does not type-check:
run `tsc --noEmit` yourself (the README gives the tsconfig). A DSL module may import only:

| Import | Resolves to |
| --- | --- |
| `gs2-studio-dsl` | The DSL runtime: `definePackage`, `defineDomainType`, `PT`, `Bind`, ... |
| `gs2-studio-dsl/gs2` | The GS2 catalog object `GS2`. |
| `./x`, `./x.ts`, `./x/index.ts` | A relative TypeScript file; an extensionless import tries these in this order. |
| `./x.json` | A relative JSON file, with or without `with { type: "json" }`. |
| `./x.njk?raw` | The text of a relative file (any extension). The only query an import may carry is `?raw`. |

Relative paths may start with `./` or `../` and reach any file on disk. Any other specifier (`node:fs`, another npm
package, `~/...`) is refused, and the published modules can be imported only
with a static `import`.

Only syntax that type stripping can remove is accepted: no `enum`, no `namespace` with values, no parameter properties.
Import types with `import type` (or `type` on the specifier): a type imported as a value does not exist at run time and
the import fails. Top-level `await` is refused.

```ts
import {
  ActionProgram,
  Bind,
  defineDomainType,
  defineMasterDataResource,
  defineOverlayDomainType,
  definePackage,
  defineUiComponent,
  dependencyPackage,
  instance,
  type LocalizedDisplay,
  overrideNamespace,
  PT,
  Source,
  transactionSettingV2,
  UiCond,
  UiItem,
  UiSource,
} from "gs2-studio-dsl";
import { GS2 } from "gs2-studio-dsl/gs2";

import inventorySurface from "./surfaces/example-inventory.json" with { type: "json" };
import giftShopTemplate from "./templates/GiftShop.cs.njk?raw";
import usageNotes from "./USAGE.md?raw";
```

## Packages

`definePackage(spec: PackageSpec): PackageDefinition` declares a package from plain data. Calling `.build()` compiles
and validates it; an entry module may export either the `PackageDefinition` directly or the result of `.build()`.

```ts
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

| Field | Records |
| --- | --- |
| `id` | The package id. |
| `version` | The package version string. |
| `display?` | The package's `LocalizedDisplay` label and description per locale. |
| `dependencies?` | `Record<string, string>` mapping dependency package ids to their source spec (see [Dependencies](#dependencies)). |
| `domainTypes?` | Local and overlay domain type definitions made with `defineDomainType` or `defineOverlayDomainType`. |
| `delegatedActions?` | Package-level delegated actions `{ target, methodName, action }[]`, where `action` is a `DelegatedActionDef`, including actions hosted on a dependency's type (see [Delegated actions](#delegated-actions)). |
| `instances?` | Rows made with `instance(...)` (see [Instances](#instances)). |
| `overlayInstances?` | Row overrides/suppressions made with `overlayInstance(...)` (see [Instances](#instances)). |
| `masterDataResources?` | Root master data resource definitions made with `defineMasterDataResource` (see [Master data resources](#master-data-resources)). |
| `masterDataOverrides?` | Settings of a dependency's namespaces, made with `overrideNamespace(...)` (see [Overriding a dependency's namespace](#overriding-a-dependencys-namespace)). |
| `userDataResources?` | Root user data resource definitions made with `defineUserDataResource` (see [User data resources](#user-data-resources)). |
| `actionTransforms?` | Action transform definitions made with `defineActionTransform` (see [Action transforms](#action-transforms)). |
| `uiComponents?` | UI component definitions made with `defineUiComponent` (see [UI components](#ui-components)). |
| `codeTemplates?` | `{ outputFileName, templateSource }[]` (see [Code templates](#code-templates)). |
| `usageNotes?` | Markdown that tells the authors of dependent packages how to use this one (see [Usage notes](#usage-notes)). |

`LocalizedDisplay` is `{ [locale: string]: { label?: string; description?: string; unit?: string } }`, for example
`{ en: { label: "Item", description: "An item a player can own." } }`.

A package may not depend on itself (`selfDependencyNotAllowed`).

## Domain types

`defineDomainType(name, spec?)` returns a plain-data `LocalDomainTypeDef` handle that you include in
`definePackage({ domainTypes: [...] })` and pass directly to `PT.ref(...)`, `instance(...)`, `Source.direct(...)`,
`defineMasterDataResource({ mount })`, `defineUiComponent(...)` and `inlineElementOf(...)`.

```ts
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
```

The handle carries its declared property names in its TypeScript type, so `sort`, `compositeKey`,
`localizedProperties`, `Source.direct(definition, ...)`, `instance(definition, ...)` and the `UiSource.prop(...)` names of
`defineUiComponent(definition, ...)` are checked by `tsc`. An overlay's handle and `dep.type("T")` carry their names
too, the published ones taken from the surface file ([Property names are type-checked](#property-names-are-type-checked)).

| Field | Records |
| --- | --- |
| `properties?` | `{ [propertyName]: PT.<kind>()... }`. The name `id` is refused by the type checker and by the build (`reservedPropertyName`). |
| `localizedDisplay?` | The domain type's `LocalizedDisplay` label and description per locale. |
| `localizedProperties?` | Label, description and unit of `id` and/or declared properties. Takes precedence over `.display(...)` on individual properties. |
| `singleEntry?` | `true` when the type has exactly one row (see [Keys and identity](#keys-and-identity)). |
| `sort?` | `{ key: propertyName \| "id" \| null, direction?: "asc" \| "desc" }`. |
| `compositeKey?` | `[propertyName, ...]` composing row ids from those properties. |
| `delegatedActions?` | `{ [methodName]: DelegatedActionDef }` (see [Delegated actions](#delegated-actions)). |

A definition does nothing until it is registered in `definePackage({ domainTypes: [...] })`: using an unregistered
definition in a resource mount, a binding source or a package-level delegated action fails the build with
`domainTypeDefinitionNotRegistered`, in an instance with `invalidInstanceType`, and as a UI component's target with
`uiComponentTargetTypeUnknown`. Two types with the same name fail with `duplicateDomainTypeName`.

### Property names are type-checked

A property name written as a string compiles only when the type it names has that property, and the error lists the names
it has. `tsc` checks the names in `UiSource.prop(...)` against the target of `defineUiComponent`, in
`UiSource.rowProp(type, rowId, name)` against `type`, in `sort`, `compositeKey`, `localizedProperties`, `targetProperty`
and a transform argument against the type that declares them, in `Source.direct(type, name)` against
`type`, and the value keys of `instance(...)` and `overlayInstance(...)` against the row's type. An overlay's names are
the ones it adds and the ones its source publishes; `localizedProperties` takes only the added ones and `"id"`.

`tsc` reports a wrong name on the name itself (`Type '"x"' is not assignable to type ...`, `Argument of type '"x"' is not
assignable to parameter of type ...` or `'x' does not exist in type ...`), also inside nested `UiItem` / `UiCond` calls:
`defineUiComponent` passes its target's names down to each `UiSource.prop(...)` written directly in its `items`. In a
variable, a helper function or a `...` spread a `UiSource.prop(...)` gets no names, so even a correct name fails there
(`parameter of type 'never'`). Write it directly in `items`, or annotate the helper's return type or the variable with
the component's names, which `PropertyNameOf<typeof T>` gives: `function attackLabel(): UiItemSpec<PropertyNameOf<typeof
Hero>> { return UiItem.label("AttackLabel", UiSource.prop("attack")); }`, `const limited: UiConditionSpec<PropertyNameOf<typeof
Hero>> = UiCond.truthy(...)`, `const extra: readonly UiItemSpec<...>[] = flag ? [...] : []` before `...extra`. A stale name
then fails on its literal there too. A helper that takes the name as a parameter types it with the same names
(`name: PropertyNameOf<typeof Hero>`), so a stale argument fails on its literal at the call. A helper generic in the
name (`<N extends string>(name: N)`) passes it on as the type argument instead, `UiItem.label<N>(className,
UiSource.prop(name))`, but then a stale name fails on the whole helper call in `items`. In `actionPropertyTransforms`, write the entries as a function of
`prop` (`actionPropertyTransforms: prop => [...]`) and a `dep.transformCall` argument that reads a property as
`prop("x")`: the overlay's names reach `prop` only once its `properties` are known. In that form any other mistake in the
entries, such as a wrong `targetProperty` or `mode`, is reported on `actionPropertyTransforms` itself (the last line of
the message names the value), as the field is optional, where the array form reports it on the value. Use the function
form where an argument reads a property. A `{ kind: "domainProperty", propertyName: "x" }` inside
`dep.transformCall(...)` is still checked, but `tsc` reports it on the `{` of the entry that spreads the call
(`... arguments: readonly DomainTypeTransformArgumentDef<"x">[] ...' is not assignable to type
'OverlayActionPropertyTransformDef<...>'`).

Slots that take a property id take the result of `dep.propertyId(...)` as well. A name typed as a plain `string` does
not compile there, even a correct one: a helper that passes a name on takes it as `<TName extends string>(name: TName)`,
or, with a UI helper annotated as above, as `name: PropertyNameOf<typeof T>`.
`tsc` does not check a row value key computed at run time (`{ [key]: value }`), a name given to a handle annotated with
the general type (`DomainTypeDef`), an inline element's (`inlineElementOf(...)`), the keys of `renamedInheritedProperties`,
the names `Source.idRef`, a `delegatedActions` parameter override, `UiCond.rowElement` and `UiSource.bandLower` /
`bandUpper` take, and a published name read from a surface that was not imported as JSON. `dsl build` refuses such a
name. In `sort`, `compositeKey`, `elementKey`, `localizedProperties`, `targetProperty`, a transform argument, a
row value key, `UiSource.prop`, a `delegatedActions` parameter override, `Source.direct` / `Source.idRef` and
`existenceProperty` it reports each place once, in the terms you wrote it (for example
`actionPropertyTransforms[0] (ConsumeItem → cost) argument "count"` or `Source.direct in "name"`), as
`<where>: "<name>" is not a property of "<Type>" (properties: ...)`.

To rename a property, rename it in `properties`, run `tsc --noEmit`, which lists every place that still uses the old
name, change each, then build: the ledger message names the id to move ([The id ledger](#the-id-ledger)).

## Properties

### Property types

`PT` builds immutable `PropertySpec` descriptors used inside `properties: { ... }`, `PT.listOf(...)` and action
transform parameters.

| Call | Type | Instance value |
| --- | --- | --- |
| `PT.string()` | string | `string` |
| `PT.int32()`, `PT.int64()` | integer | `number` |
| `PT.float32()`, `PT.float64()` | floating point | `number` |
| `PT.bool()` | boolean | `boolean` |
| `PT.timestamp()` | timestamp, sent to GS2 as Unix time in milliseconds | a UTC ISO 8601 `string` (see below), such as `"2026-11-30T15:00:00Z"` |
| `PT.localizedString()` | text per locale, delivered as an asset (only with `.assetDelivery()`) | `{ [locale]: string }`, such as `{ ja: "剣", en: "Sword" }` |
| `PT.enum(...values)` | one of `values` | `string` |
| `PT.ref(target)` | a reference to a row of another type (`LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DependencyDomainTypeRef`, or `() => target` for forward/self references) | the row id (`string`) |
| `PT.inline(target)` | a value of another domain type, embedded | an object |
| `PT.listOf(elementType)` | a list | an array |
| `PT.inlineElement(schema)` | an element of a list, from `defineInlineElement` (only inside `PT.listOf`) | an object |
| `PT.verifyAction()`, `PT.consumeAction()`, `PT.acquireAction()` | a GS2 transaction action | an action value |

A timestamp value is `YYYY-MM-DDTHH:mm:ssZ`, or `YYYY-MM-DDTHH:mm:ss.SSSZ` with exactly three fraction digits. It is
UTC: it ends with `Z`, never with an offset such as `+09:00`, so convert local times yourself (00:00 on 1 December 2026
in Japan, UTC+9, is `"2026-11-30T15:00:00Z"`). The date and time must exist (no `24:00:00`, no 30 February) and the year
is 0001 to 9999. `tsc` checks none of this; `dsl build` refuses another form (`it is not a UTC ISO 8601 timestamp`) and a
date or time that does not exist (`it is not a valid date and time`).
The end of an absolute period is not inside it: GS2-Schedule treats such an event as running while `absoluteBegin <=
now < absoluteEnd`, so `endAt` of `foundation-economy-schedule`'s `Schedule` is the first moment after the period.
`"2026-12-31T15:00:00Z"` keeps 31 December open to its end in Japan.
The DSL is evaluated at every build, so a timestamp computed with JavaScript's `Date` is fine when it starts from a
fixed time and ends in the form above; one computed from the current time moves at every build, and the next deploy
moves the period with it.

`PT.ref` takes a domain type handle (`Item`), a thunk (`() => Item`) for circular or forward references, or a
dependency type handle (`dep.type("Item")`; see [Dependencies](#dependencies)). An unregistered target fails with
`invalidRefTarget`.

`example-heroes` delivers its data to the client as assets, so its properties use `.assetDelivery()` and no GS2 resource
binds them:

```ts
const Hero = defineDomainType("Hero", {
  properties: {
    rarity: PT.ref(Rarity).assetDelivery().required(),
    element: PT.enum("Fire", "Water", "Wind").assetDelivery().required(),
    attack: PT.int32().assetDelivery().required(),
    maxAttack: PT.int32().assetDelivery().required(),
    limited: PT.bool().assetDelivery().required(),
    availableUntil: PT.timestamp().assetDelivery().requiredWhen(Cond.eq("limited", true)),
    tags: PT.listOf(PT.string()),
  },
  localizedDisplay: text("Hero", "A hero a player can recruit."),
  localizedProperties: {
    id: text("ID", "Identifies the hero."),
    rarity: text("Rarity", "How rare the hero is."),
    element: text("Element", "The hero's element."),
    attack: text("Attack", "Attack at the first level."),
    maxAttack: text("Max attack", "Attack at the last level."),
    limited: text("Limited", "Whether the hero is offered for a limited time."),
    availableUntil: text("Available until", "When a limited hero stops being offered."),
    tags: text("Tags", "Free-form search tags."),
  },
});
```

### Property modifiers

Each modifier returns a new immutable `PropertySpec`:

| Modifier | Records |
| --- | --- |
| `.required()` | The property must have a value. |
| `.requiredWhen(condition, requiredWhenMet = true)` | Required when `condition` holds. With `requiredWhenMet = false` it is never required, whether `condition` holds or not. |
| `.optionalWhen(condition)` | Same as `.requiredWhen(condition, false)`. |
| `.masterData()` | Binding hint `masterData`: a master data resource fills the property. |
| `.userData()` | Binding hint `userData`: a user data resource fills the property. |
| `.assetDelivery()` | Binding hint `assetDelivery`: the value is delivered to the client as an asset. |
| `.display(entry)` | The property's `LocalizedDisplay` label, description and unit. |

Without a modifier a property is optional and its binding hint is `none`. The last requirement modifier wins.

`dsl build` refuses a `.masterData()` property that no master data resource binds ("No master data resource binds this
property.") and a `.userData()` property that no user data resource binds ("No user data resource binds this
property."): bind it, or remove the hint.

Choose the hint by what reads the value. This holds for a property an overlay adds as well:

| What reads the value | Hint | Why |
| --- | --- | --- |
| The game client, from the rows the package authors: a UI component shows it, or game code reads it | `.assetDelivery()` | Code generation writes each row's value into an asset the client loads. It needs no resource. |
| Only deploy: an `actionPropertyTransforms` argument (`{ kind: "domainProperty", propertyName }`) turns it into a GS2 action | none, or `.assetDelivery()` when the client shows it too | Deploy reads the row's value whatever the hint. |
| A field of a GS2 master data model, filled by a master data resource of this package (`Bind.domainProperty`, `ActionProgram.domainProperty`) | `.masterData()` | The client reads it from GS2 master data. Only the package's own resources count, so a package cannot fill it through a dependency's resource. |
| Per-player state that a user data resource of this package fills | `.userData()` | Rows hold no value for it, so an argument that reads it gets none. |

A property without a hint is still a member of the generated model, but nothing fills it on the client: a UI item that
shows it shows the member's default (empty or `0`).

A value that deploy sends to GS2 and the client also shows (`.assetDelivery()`), such as a cost, changes on the two
sides at different times. The client shows the value code generation wrote into its build; GS2 applies the deployed
value, after up to 5 minutes of its master data cache (LLM.md "9. Changes after a deploy"). Until both are updated, the
game shows one value and GS2 applies the other, and a build made before the change keeps showing the old value. Change
such a value with a deploy and a client update together.

Binding hints the build accepts for each shape:

| Property | Accepted hints |
| --- | --- |
| `PT.localizedString()` | `assetDelivery` only |
| `PT.inline(T)` | any but `masterData` |
| `PT.listOf(PT.inline(T))` | `userData`, `none` |
| `PT.listOf(PT.inlineElement(schema))` | `masterData` only |
| `PT.listOf(T)` of any other element (a scalar, `PT.ref(target)`, an action) | any but `assetDelivery` |
| `PT.verifyAction()`, `PT.consumeAction()`, `PT.acquireAction()` | any but `assetDelivery` |
| a member of `compositeKey` | `masterData`, `assetDelivery` |
| an `elementKey` member of an inline element | `masterData` only |
| any other property of an inline element | `masterData`, `assetDelivery` |

The value of a list or of an action cannot be written into an asset, so the type definition refuses `.assetDelivery()`
on one. To show a list in the client, split it into one property per element, or make it a list of inline elements
(`PT.listOf(PT.inlineElement(schema))`), whose element properties take `assetDelivery`.

### Localized text

A `PT.localizedString` property holds one text per locale on each row, for text the game shows in the player's
language, such as an item's display name. Declare one property, not one per language:

```ts
displayName: PT.localizedString().assetDelivery(),
```

A row gives it `displayName: { ja: "エリクサー", en: "Elixir" }` ([Instances](#instances)), and a `label` shows it:

```ts
UiItem.label("NameLabel", UiSource.prop("displayName")),
```

- Locales are BCP 47 tags (`en`, `ja`, `zh-Hant`); a row may hold any set of them. Every text must be non-empty, and
  `.required()` asks for at least one.
- Only `.assetDelivery()` is accepted: no GS2 resource field holds text per locale, so it is neither a binding nor an
  action transform argument. It cannot be a list element, a key or sort member, a transform parameter, or a property of
  an inline element.
- Unity: generated code reads it as `Gs2Bind.Localization.Gs2LocalizedText`, which `io.gs2.bind` 2026.11.3 and later
  provide, so code generation raises the Unity project's `io.gs2.bind` to that release (it never lowers a pin).
  `io.gs2.unity.sdk` comes with it as its dependency; a project that pins `io.gs2.unity.sdk` / `io.gs2.csharp.sdk`
  itself has the pin raised to 2026.11.12 / 2026.11.10, the SDKs it compiles against. A project without localized
  properties or [localized templates](#localized-templates) needs no newer `io.gs2.bind`.
  A `label` shows the translation for `Gs2Locale.Current`: the exact locale, then the same language, then `en`, then
  `ja`, then the first one. The locale starts from the device language; with `com.unity.localization` installed it
  follows Unity Localization's selected locale with nothing to set up, and without it the game calls
  `Gs2Locale.Set("ja")`.

A `templateLabel` placeholder and a `UiCond` operand read it too, as the translation a `label` shows:

```ts
UiItem.templateLabel("GiftTagLabel", "{name}: {message}", {
  name: UiSource.prop("displayName"),
  message: UiSource.prop("giftMessage"),
}),
UiItem.activeToggle("NameToggle", UiCond.truthy(UiSource.prop("displayName"))),
```

- A `templateLabel` placeholder is replaced by the translation, or by empty text when the row has none.
- In a condition, a row without a translation reads as empty text `""`. `UiCond.truthy` holds when the row has at least
  one translation; the fallback above finds one for every locale, so the result does not depend on the locale.
  `UiCond.eq` and `UiCond.neq` compare the translation for `Gs2Locale.Current` with a string literal, a `string`
  property or other localized text, exactly (case-sensitive): `UiCond.eq(UiSource.prop("displayName"), UiSource.lit("Elixir"))`
  holds only while the locale resolves to that text.
- Localized text has no order, and comparing it with a number, a boolean, `null` or a property that is not text gives
  the same result for every row, so `gt`, `gte`, `lt`, `lte` and those comparisons leave the item out of code generation
  with a warning that `dsl build` and `project check` report.
- Like a `label`, a `templateLabel`, `activeToggle` or `interactable` that reads localized text applies itself again
  when `Gs2Locale.Changed` fires while it is enabled.

#### Localized templates

The template of a `templateLabel` can be text per locale too, for the words around values and for fixed text such as a
heading or a button caption. Fixed text is a template without placeholders, with no sources:

```ts
UiItem.templateLabel(
  "CountLabel",
  { ja: "残り {count} 個", en: "{count} left" },
  { count: UiSource.prop("count") }
),
UiItem.templateLabel(
  "HeadingLabel",
  { ja: "ギフトショップ", en: "Gift shop", "zh-Hant": "禮品店" },
  {}
),
```

- Its locales follow the rules of a `PT.localizedString` row: any set of BCP 47 tags (`en`, `ja`, `zh-Hant`, `ko`),
  each once, every text non-empty, and at least one (`uiComponentTemplateLabelLocaleInvalid` names the problem). It is stored under canonical tags (`ja-jp` becomes
  `ja-JP`).
- Every locale's template uses the same placeholders, in its own order (`"残り {count} 個"`, `"{count} left"`). A
  locale that leaves out a placeholder another locale uses fails with `uiComponentTemplateLabelLocalePlaceholderMissing`
  (`locale`, `key`), so no language drops a value; `sources` match the placeholders as for one template.
- Unity: the component sends the template for `Gs2Locale.Current`, chosen as a `label` chooses a translation (the exact
  locale, then the same language, then `en`, then `ja`, then the first one), and sends it again when
  `Gs2Locale.Changed` fires while it is enabled. It needs no localized property: code generation raises `io.gs2.bind`
  to 2026.11.3 as localized properties do.
- Fixed text reads no row, so it is sent as soon as the component is enabled, before its handler holds a row, and
  `fallbackText` is not used. Like every item, it still needs the type's handler above it. A template with placeholders
  sends `fallbackText` while no row is loaded, as one template does.
- A package that has one needs GS2 Studio 2026.11.18 or later, which its `package.json` states for older releases to
  refuse it. A template given as one string reads the same in every locale.

### Conditions

`Cond` builds the conditions of `requiredWhen` and `optionalWhen`. `propertyName` names another property of the same
type, and a condition is judged on the values of one row. `requiredWhen(condition)` requires a value in every row
whose values do not rule `condition` out. `optionalWhen(condition)`, which is `requiredWhen(condition, false)`, never
requires a value. With either, the GS2 Studio master data editor does not accept a value in a row whose values rule
`condition` out.

| Member | Holds when |
| --- | --- |
| `Cond.eq(propertyName, value)`, `Cond.neq(propertyName, value)` | The property equals (does not equal) `value` (`string \| number \| boolean`). |
| `Cond.gt`, `Cond.gte`, `Cond.lt`, `Cond.lte` `(propertyName, value: number)` | The numeric comparison holds. |
| `Cond.isSet(propertyName)`, `Cond.isNotSet(propertyName)` | The property has (has no) value. |
| `Cond.and(first, ...rest)`, `Cond.or(first, ...rest)` | All (any) of at least one condition. |
| `Cond.not(condition)` | `condition` does not hold. |

A `Cond` call returns the condition as plain data, and a dependency's surface publishes a conditional property's
condition in that form (`propertyDetails.<property>.condition`): `{ "kind": "<member>", "propertyName", "value" }` for
a comparison (`kind` is the member's name, such as `eq` or `gte`), `{ "kind", "propertyName" }` for `isSet` and
`isNotSet`, `{ "kind": "and" | "or", "children": [...] }` and `{ "kind": "not", "child" }`. For example
`Cond.or(Cond.eq("repeatType", "daily"), Cond.eq("repeatType", "weekly"))` is `{ "kind": "or", "children": [{ "kind":
"eq", "propertyName": "repeatType", "value": "daily" }, { "kind": "eq", "propertyName": "repeatType", "value": "weekly"
}] }`.

## Keys and identity

Every type has the reserved property `id`; a row's `id` identifies it within its type. Three settings change how rows
are identified and ordered.

**Single entry.** `singleEntry: true` declares a type with one row. That row's id must be the type name in lower case
(`GameSettings` → `gamesettings`; for an overlay, the name of the type's first declaration, as below); another id
fails with `singleEntryInstanceIdMismatch`, whose `expectedId` names the id to use. That holds also for a row or an
`overlayInstance` of a dependency's single-entry type, except one that a surface from an older GS2 Studio re-exports,
whose id `dsl build` cannot tell. A single-entry type cannot also have a composite key.

The rule is the same for every single-entry type, of master data or user data, in your package or a dependency: the
id is the name the type's first declaration gives it, in lower case, and an overlay that renames the type does not
change it. The same id names the row in the game: the generated `<Type>Handler` of a single-entry type has no row id in
its Inspector and always holds that row, and it is the `rowId` that `UiSource.rowProp` takes for the type
([Another type's row](#another-types-row)). A dependency's surface gives the id as
`types.<Type>.singleEntryRowId`, beside `singleEntry: true`, whether or not a package ships the row: for a dependency's
`GameSettings`, it is `"gamesettings"`. A surface written by
an older GS2 Studio lacks it: write the surface again with `dsl surfaces`, or lower-case the type's key in the surface
of its `canonicalPackageId`.

```ts
const GameSettings = defineDomainType("GameSettings", {
  singleEntry: true,
  properties: {
    partySize: PT.int32().assetDelivery().required(),
  },
  localizedDisplay: text("Game settings", "Settings shared by the whole game."),
  localizedProperties: {
    id: text("ID", "The one settings row."),
    partySize: text("Party size", "How many heroes a party holds."),
  },
});
```

**Composite key.** `compositeKey: [first, ...rest]` makes each row id the members' values joined with `.`. Members must
be declared properties of type `string`, `int32`, `int64`, `bool`, `enum` or `ref`, with hint `masterData` or
`assetDelivery`; `id`, duplicates and unknown names fail with `invalidCompositeKey`. The parts are joined in the order of
the members' **property ids**, not in the order you pass them. A `ref` member's value is the id of the row it refers
to; when that row is itself composite-keyed, the part is its composed id, `.` included. Any other member value may not
contain `.`. A row id that differs from the composed id fails `dsl build` ("instance ids that no longer match their
composite-key values"), which names each such row's id and the id to give its `instance(...)`
(`"<id>" → "<id to use>"`). When that id would be another row's too, it asks you first to change the key values of
those rows so that each composes an id of its own. A failed build writes no ledger.

The member ids of your own type are random until the ledger records them, so author a composite-key type in two steps:
build it with `--write-ledger` before it has rows, read the members' `property:<Type>.<name>` ids in `id-ledger.json`,
then add the rows with their values in ascending id order and build again. A dependency's type takes its member ids
from the dependency, not from your ledger: read the members from its surface's `types.<Type>.compositeKey`, which
names them in the order their values join (their ids are under `types.<Type>.properties`).

```ts
const HeroLevel = defineDomainType("HeroLevel", {
  properties: {
    hero: PT.ref(Hero).assetDelivery().required(),
    level: PT.int32().assetDelivery().required(),
    attack: PT.int32().assetDelivery().required(),
  },
  compositeKey: ["hero", "level"],
  localizedDisplay: text("Hero level", "A hero's stats at one level."),
  localizedProperties: {
    id: text("ID", "Composed from the hero and the level."),
    hero: text("Hero", "The hero this level belongs to."),
    level: text("Level", "The level number."),
    attack: text("Attack", "Attack at this level."),
  },
});
```

**Sort order.** `sort: { key: propertyName, direction? }` orders rows by a property that is required (`.required()`) and
of a primitive or enum type, or by `"id"`; otherwise the build fails with `invalidSortKey`. `{ key: null, direction }`
sorts by the reserved id. Without `sort`, rows sort by id ascending. An overlay orders its rows as the type it overlays
unless it gives a `sort` other than id ascending ([Overlay types](#overlay-types)).

```ts
const Rarity = defineDomainType("Rarity", {
  properties: {
    weight: PT.int32().assetDelivery().required(),
  },
  sort: { key: "weight", direction: "desc" },
  localizedDisplay: text("Rarity", "How rare a hero is."),
  localizedProperties: {
    id: text("ID", "Identifies the rarity."),
    weight: text("Weight", "Higher weights sort first."),
  },
});
```

## Instances

`instance(type, id, values)` creates an `AuthoredInstanceSpec` passed in `definePackage({ instances: [...] })`.

| Target | Value keys |
| --- | --- |
| `LocalDomainTypeDef` | Property names of the definition (checked against declared names by `tsc`). `tsc` asks for every `.required()` property except `.userData()` ones, whose values a user data resource fills per player. |
| `OverlayDomainTypeDef` | Declared property names of the overlay, published names of its source type, or property ids (checked by `tsc`, which asks for every `.required()` property the overlay adds). |
| `DependencyDomainTypeRef` (`dep.type("T")`) | Property names the dependency publishes for the type, or property ids (checked by `tsc`). |

Values are JSON: `string`, `number`, `boolean`, `null`, arrays and objects. A `ref` value is the target row's id; a
list value is an array; an inline element list is an array of objects keyed by the element's property names. A key that
names no property fails with `unresolvedPropertySlot`. A row of an unregistered type fails with `invalidInstanceType`.

```ts
instances: [
  instance(Rarity, "common", { weight: 1 }),
  instance(Rarity, "rare", { weight: 10 }),
  instance(Hero, "blaze", {
    rarity: "rare",
    element: "Fire",
    attack: 12,
    maxAttack: 120,
    limited: false,
    tags: ["starter"],
  }),
  instance(HeroLevel, "blaze.1", { hero: "blaze", level: 1, attack: 12 }),
  instance(HeroLevel, "blaze.2", { hero: "blaze", level: 2, attack: 18 }),
  instance(GameSettings, "gamesettings", { partySize: 4 }),
],
```

`overlayInstance(type, sourceInstanceId, { overrides?, suppressed? })` creates an `OverlayInstanceSpec` passed in
`definePackage({ overlayInstances: [...] })`. It changes a row that a dependency ships without copying it: `overrides`
replaces the listed values (keys resolve like `instance` keys); `suppressed` is a boolean flag on the row. `type` is a
dependency type (`dep.type("T")`) or an `OverlayDomainTypeDef`. An overlay row aimed at a local type fails with
`invalidInstanceDomainTypeKind`.

## Overlay types

An overlay type extends a dependency's type: rows of the overlay are rows of the dependency's type, and the overlay adds
properties and settings. Make one with `defineOverlayDomainType(name, options, spec?)` and include it in
`definePackage({ domainTypes: [...] })`; `options` usually comes from `dep.overlay("TypeName")`, which supplies the
source, `singleEntry` (with `singleEntryRowId`) and the published properties, inline schemas and delegated actions.

```ts
const Item = defineOverlayDomainType("Item", inventory.overlay("Item"), {
  properties: {
    giftMessage: PT.string().assetDelivery(),
    displayName: PT.localizedString().assetDelivery(),
  },
  localizedProperties: {
    giftMessage: text("Gift message", "Shown when the item arrives as a gift."),
    displayName: text("Display name", "The item's name in the player's language."),
  },
});
```

Inherited properties are addressed by the names the dependency publishes, for example in `UiSource.prop(...)`,
`Source.direct(...)` and instance values.

| Field in `spec` | Records |
| --- | --- |
| `properties?` | `{ [propertyName]: PT.<kind>()... }` added by this overlay. |
| `localizedDisplay?` | The overlay type's `LocalizedDisplay` label and description per locale. |
| `localizedProperties?` | Display metadata for added properties and `id`. An inherited property keeps its source's; a key naming one fails. |
| `sort?` | `{ key: propertyName \| null, direction?: "asc" \| "desc" }`. Without it, the overlay keeps the dependency's order, as does the overlay that `defineUiComponent`, `delegatedActions`, `UiCond.rowElement` and `UiSource.rowProp` create for a dependency type (`types.<Type>.sort` of the surface). It replaces that order; `{ key: null }` with `"asc"` is the same as no `sort`. |
| `compositeKey?` | `{ kind: "inherit" }`, `{ kind: "suppress" }`, or `{ kind: "override", members: [...names] }`. |
| `actionPropertyTransforms?` | Transform calls attached to an action property of the type: `{ targetProperty, mode?: "replace" \| "append", transform, arguments }` for a transform of this package (its `ActionTransformDef` or `() => transform`), or `{ targetProperty, mode?, transformPackageId, transformId, arguments }` for a dependency's. `mode` defaults to `"replace"`; `"append"` lets each package that overlays the type add its own transform to the same action. One overlay writes one entry per property in either mode (a second fails with `duplicateActionPropertyTransformTarget`): to add several actions, give the entry `calls`, `{ targetProperty, mode?, name?, calls: [{ when?, transform, arguments }, ...] }` ([Several calls on one property](#several-calls-on-one-property)). `arguments` is `{ parameterName, source }[]`, where `source` is `{ kind: "static", value }`, `{ kind: "domainProperty", propertyName }`, `{ kind: "actionLiteral", value }`, `{ kind: "placeholder", value }` or a nested `{ kind: "actionTransformRef", invocation }`. For a dependency's transform, write `{ targetProperty, mode, ...dep.transformCall(name, { <parameter>: source }) }`. The field also takes a function of `prop` that returns the entries (`prop => [...]`); `prop("x")` is `{ kind: "domainProperty", propertyName: "x" }`, and `tsc` reports a wrong `"x"` on that literal ([Property names are type-checked](#property-names-are-type-checked)). `dsl build` refuses a top-level argument the transform does not declare, one named twice, and a missing required one. |
| `delegatedActions?` | `{ [methodName]: DelegatedActionDef }`, as [delegated actions](#delegated-actions). |
| `renamedInheritedProperties?` | `Record<string, string>`; not covered by this reference. |

Names in `sort`, `compositeKey`, `targetProperty` and a transform argument's `propertyName` resolve against the
overlay's own properties and the published ones; `tsc` refuses a name that resolves to neither, and so does `dsl build`
(`unresolvedPropertySlot`). Two overlays of the same source type fail with `duplicateOverlaySource`. The overlay that
`defineUiComponent`, `delegatedActions`, `UiCond.rowElement` and `UiSource.rowProp` create for a dependency type is not a
second one: they use your declared overlay of the type when there is one, and share one overlay otherwise.

`example-gift-sale` overlays `example-gift-shop`'s `GiftBox`, whose published `cost` is a `list<consumeAction>`. It adds
a `price` and appends `example-inventory`'s `ConsumeItem` to `cost`, so every box costs `price` coins. Each row of the type
gets the transform, the gift shop's own rows included; `overlayInstance` gives the gift shop's `starter` row its price:

```ts
import {
  type ActionTransformOutputSpec,
  defineActionTransform,
  defineOverlayDomainType,
  definePackage,
  defineUiComponent,
  dependencyPackage,
  instance,
  type LocalizedDisplay,
  overlayInstance,
  PT,
  UiCond,
  UiItem,
  UiSource,
} from "gs2-studio-dsl";

import giftShopSurface from "./surfaces/example-gift-shop.json" with { type: "json" };
import inventorySurface from "./surfaces/example-inventory.json" with { type: "json" };

function text(label: string, description: string): LocalizedDisplay {
  return { en: { label, description } };
}

const giftShop = dependencyPackage(giftShopSurface);
const inventory = dependencyPackage(inventorySurface);

// The price is a property this package adds to the gift shop's GiftBox. Inventory's ConsumeItem turns it into an action
// that is appended to the cost of every box, so opening a box consumes that many coins.
const GiftBox = defineOverlayDomainType("GiftBox", giftShop.overlay("GiftBox"), {
  properties: {
    price: PT.int32().assetDelivery().required(),
  },
  // Every generated list of gift boxes shows the cheapest box first.
  sort: { key: "price", direction: "asc" },
  actionPropertyTransforms: prop => [
    {
      targetProperty: "cost",
      mode: "append",
      ...inventory.transformCall("ConsumeItem", {
        itemName: { kind: "static", value: "coin" },
        count: prop("price"),
      }),
    },
  ],
  localizedProperties: { price: text("Price", "How many coins opening the box costs.") },
});

// A bonus that grants several rewards at once: one transform, so that one action property can take it. Each reward is a
// delegation output that calls inventory's AcquireItem; an output whose conditions do not all hold is left out, so a
// bonus with no coins or no item grants only the rest. The outputs are built outside defineActionTransform, so they need the
// ActionTransformOutputSpec[] annotation.
const acquireItem = {
  transformPackageId: inventory.packageId,
  transformId: inventory.transformId("AcquireItem"),
};

const bonusOutputs: ActionTransformOutputSpec[] = [
  {
    kind: "delegation",
    target: acquireItem,
    conditions: [{ sourceParameter: "coins", operator: "gt", value: 0 }],
    arguments: {
      itemName: { kind: "static", value: "coin" },
      count: { kind: "parameter", sourceParameter: "coins" },
    },
  },
  {
    kind: "delegation",
    target: acquireItem,
    conditions: [
      { sourceParameter: "item", operator: "neq", value: "" },
      { sourceParameter: "itemCount", operator: "gt", value: 0 },
    ],
    arguments: {
      itemName: { kind: "parameter", sourceParameter: "item" },
      count: { kind: "parameter", sourceParameter: "itemCount" },
    },
  },
];

const GrantBonus = defineActionTransform("GrantBonus", {
  category: "acquire",
  parameters: {
    coins: { type: PT.int32() },
    item: { type: PT.ref(inventory.type("Item")), required: false },
    itemCount: { type: PT.int32(), required: false },
  },
  outputs: bonusOutputs,
});

export const exampleGiftSale = definePackage({
  id: "example-gift-sale",
  version: "0.0.1",
  display: text("Gift sale", "Gift boxes that cost coins to open."),
  dependencies: {
    [giftShop.packageId]: "*",
    [inventory.packageId]: "*",
  },
  domainTypes: [GiftBox],
  actionTransforms: [GrantBonus],
  instances: [
    instance(inventory.type("Item"), "coin", {}),
    instance(GiftBox, "premium", { item: "elixir", count: 10, price: 5 }),
  ],
  // The gift shop's own box needs a price too.
  overlayInstances: [overlayInstance(GiftBox, "starter", { overrides: { price: 1 } })],
  uiComponents: [
    defineUiComponent(GiftBox, {
      items: [
        UiItem.templateLabel("PriceLabel", "{price} coins", { price: UiSource.prop("price") }),
        // name and description label the item in GS2 Studio's editor only.
        UiItem.value("PriceValue", UiSource.prop("price"), {
          name: "Price (number)",
          description: "Sends the price as an int for the game to format.",
        }),
        // Disables the box's Open button while the player owns fewer coins than the box costs. The coin row of
        // inventory's Item is read from the Item Handler above this row in the scene.
        UiItem.interactable(
          "AffordableInteractable",
          UiCond.gte(
            UiSource.rowProp(inventory.type("Item"), "coin", "count"),
            UiSource.prop("price")
          )
        ),
      ],
    }),
  ],
});
```

### Several calls on one property

An entry with `calls` adds the actions of each call, in order. `example-box-stocks` adds two costs to the same `GiftBox`,
each only to the boxes whose row sets it:

```ts
// A box costs a key when its row names one, and tickets when its row sets how many. A box that sets neither costs
// only its price.
const GiftBox = defineOverlayDomainType("GiftBox", giftSale.overlay("GiftBox"), {
  properties: {
    boxKey: PT.ref(BoxKey).assetDelivery(),
    tickets: PT.int32().assetDelivery(),
  },
  actionPropertyTransforms: prop => [
    {
      targetProperty: "cost",
      mode: "append",
      calls: [
        {
          when: [{ property: "boxKey", operator: "neq", value: "" }],
          transform: keys.consume,
          arguments: [
            { parameterName: "item", source: prop("boxKey") },
            { parameterName: "count", source: { kind: "static", value: 1 } },
          ],
        },
        {
          when: [{ property: "tickets", operator: "gt", value: 0 }],
          transform: tickets.consume,
          arguments: [
            { parameterName: "item", source: { kind: "static", value: "festival" } },
            { parameterName: "count", source: prop("tickets") },
          ],
        },
      ],
    },
  ],
});
```

| Field | Records |
| --- | --- |
| `calls` | Each call is a transform of this package (`transform`) or of a dependency (`...dep.transformCall(name, args)`) with its `arguments`, as in an entry without `calls`. The source of an argument is `{ kind: "static", value }` or a property of the row (`prop("x")`); another source fails with `invalidActionCalls`. |
| `calls[].when?` | `{ property, operator, value }[]`: a row gets the call's actions only when each `property` of the row compares to its `value`, by the rules of an output's `conditions` ([Action transforms](#action-transforms)). A property the row leaves unset meets no condition, `neq` included. Without `when`, every row gets them. |
| `name?` | The name of the transform the build writes for the entry; the type's name followed by the property's when left out (`GiftBoxCost`). To replace a transform you wrote yourself with `calls` and keep its id, give its name here and take it out of `actionTransforms`. |

The build writes the calls as one transform of this package, so GS2 Studio lists that transform (and shows its calls
on the property while nothing else invokes it), its id is in the
ledger as `transform:<name>`, and its name must differ from the package's other transforms. `when` and `prop` read the
overlay's own properties, `id`, and the inherited ones that hold a number, a string, a bool, a timestamp, an enum or a
`ref` whose type the surface writes without a package (`ref<Type>`). For another inherited property, such as a
`ref<other-package:Type>`, or to attach the same calls to several types, define the transform
yourself ([Bundling several actions](#bundling-several-actions)).

### Sources of a dependency's transform

`dep.transformCall(name, args)` takes one source per parameter name:

| Source | Argument value |
| --- | --- |
| `{ kind: "static", value }` | A fixed JSON value. A `ref<T>` parameter takes a row id of `T`. |
| `prop("<propertyName>")`, or `{ kind: "domainProperty", propertyName }` | The value of the row's property `propertyName`: an added or a published property of the overlay. `prop` is the parameter of `actionPropertyTransforms: prop => [...]`. |
| `{ kind: "placeholder", value }` | `value` passed through unchanged, for example `#{slot}`. |
| `{ kind: "actionLiteral", value }`, `{ kind: "actionTransformRef", ... }` | Signature only; not covered by this reference. |

These are the shapes of an `actionPropertyTransforms` argument, which names a property of the row. `dep.transformProgram`
takes the shapes of an action program argument instead, which name a property through a `Source`
(`{ kind: "domainProperty", source: Source.direct(...) }`; see
[Action programs and arguments](#action-programs-and-arguments)).

An action program argument that reads an action property gets the actions `actionPropertyTransforms` give it, as a
resource whose action is the property itself does. An `actionPropertyTransforms` argument reads the row's own value
instead: reading the property its transform changes gives the row's actions as authored, and reading another action
property a transform of the type changes, in any package's overlay, stops deploy, since those actions would be missing
(the type editor shows it when both transforms are in the same overlay). Read another property, or attach one transform
that does both.

### Which surface to overlay from

A type can appear in the surfaces of several dependencies: the package that declares it, and each package that overlays
it, such as a character package's `Character` and a grade package that adds `grade` to it. Every surface entry with the
same `canonicalPackageId` and `canonicalTypeId` is the same type, and your package has one overlay of it whichever
surface you start from: `dep.overlay(...)` of two of those surfaces in two `defineOverlayDomainType` fails with
`duplicateOverlaySource`, and `defineUiComponent`, `delegatedActions`, `UiCond.rowElement` and `UiSource.rowProp` use that
one overlay whichever of those surfaces their `dep.type(...)` comes from.

The surface you start from decides the names the overlay can use. Each surface publishes the type with its own package's
names and the names it inherits: the grade package's surface lists `grade` and the character package's properties, while
the character package's surface does not list `grade`. Make the overlay from the surface of the package whose names you
need. Your overlay then extends the declaration that surface publishes (for the grade package's surface, the grade
package's overlay of `Character`), so it inherits everything that declaration has.

Code generation writes one file per class name on the type, whichever package declares the item.
An item of yours whose class name the surface you overlay from lists under `types.<Type>.uiComponents` replaces that
item, and `dsl build` warns about it ([Dependencies](#dependencies)). An item whose class name only another package's
overlay of the type uses makes `dsl build` warn too when your package depends on that package, directly or through
another dependency, because `dsl build` cannot tell whether the two items generate the same code. If they generate
different code, `project check` and `codegen unity` then fail: the two packages
`each generate GS2Studio/Generated/Handlers/UI/<Type><className>.cs with different content`. Before adding an item, read
`types.<Type>.uiComponents` in each surface that lists the type, and give the item a class name none of them lists,
unless it is meant to replace an item of the surface you overlay from.

## Inline elements

An inline element is the element type of a list property: each row of the host type holds a list of elements, and the
element has no table of its own. `defineInlineElement(name, spec)` makes the element schema, and
`PT.listOf(PT.inlineElement(schema))` declares the list property, which must have the hint `masterData`.

| Field | Records |
| --- | --- |
| `properties` | `{ [propertyName]: PT.<kind>()... }` declared on the element. |
| `elementKey?` | The property names that identify an element within its row. The element id is the row id and the key values joined with `.`. |
| `localizedDisplay?` | The element type's `LocalizedDisplay` label and description. |
| `localizedProperties?` | Display metadata for `id` and/or element properties. |
| `sort?` | `{ key: propertyName \| "id" \| null, direction?: "asc" \| "desc" }`. |
| `delegatedActions?` | `{ [methodName]: DelegatedActionDef }` on the element. |

A schema may back one list property only; attaching it to a second property fails with `invalidBindingValue`.

`inlineElementOf(host, firstPropertyName, ...nestedPropertyNames)` refers to the elements of a list property, for
`mount` of a resource, `Source.direct(...)`, `defineUiComponent(...)` and `UiCond.rowElement(...)`. `host` is a domain
type handle (`LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DependencyDomainTypeRef`) or a thunk `() => host`.

## The GS2 catalog

`GS2` (from `gs2-studio-dsl` or `gs2-studio-dsl/gs2`) lists every GS2 service and model the DSL can configure:
`GS2.<service>.<Model>` is `{ service, modelName }`, for example `GS2.inventory.SimpleItemModel`. Passing it to a
resource's `model` field types the resource's `bindings` with that model's fields. Action names in transforms and
delegated actions are written `Gs2<Service>:<ActionName>` (`Gs2Inventory:AcquireSimpleItemsByUserId`) and
`Gs2<Service>:<Model>.<Method>` (`Gs2Exchange:RateModel.Exchange`).

## Master data resources

A master data resource configures one GS2 master data model. Without a `mount` it is one entry (a namespace, a settings
model); mounted on a domain type it is one entry per row of that type, with field values taken from the row. Only a
mounted resource can read properties (`Bind.domainProperty`); see [Bindings](#bindings) for what each kind accepts.

Declare one with `defineMasterDataResource({ model, ... })` and include it in `definePackage({ masterDataResources })`
(or in a parent's `children` / `arrayChildren`). Include each definition in one place; a definition included twice fails with
`resourceDefinitionAttachedTwice`, so make a second definition for a second resource. Each resource definition is a plain-data handle you can pass directly
(or via `() => resource` for forward references) to `linkedMaster`, `resourceLink`, `grnFieldMounts`, `targetResource`,
or action transform outputs.

```ts
const SimpleItemModel = defineMasterDataResource({
  model: GS2.inventory.SimpleItemModel,
  mount: Item,
  bindings: {
    name: Bind.domainProperty(Source.direct(Item, "id")),
  },
});
```

```ts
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
```

| Field | Records |
| --- | --- |
| `model` | `GS2.<service>.<Model>`. Types `bindings`. |
| `mount?` | A domain type handle (`LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DependencyDomainTypeRef`), thunk `() => Type`, or `inlineElementOf(...)`. One entry per row of the type or per element of the inline element list. |
| `bindings?` | The fields' values (see [Bindings](#bindings)), typed by the model. |
| `domainPropertyBindings?` | The same, untyped: field paths the catalog schema does not describe. |
| `children?` | Child `MasterDataResourceDef[]`, such as a model inside a namespace. |
| `arrayChildren?` | `{ [arrayFieldName]: MasterDataResourceDef[] }`: elements of array fields of this model, such as `acquireActions`. Each child's model must be the field's element model. |
| `actionProgram?` | For an action model (`GS2.transaction.AcquireAction`, ...): the action this entry performs (see [Action programs](#action-programs-and-arguments)). |
| `actionPropertyPrograms?` | `{ [propertyName]: ActionProgram }` for action fields; not covered further by this reference. |
| `resourceLink?` | A local resource handle (or `() => resource`), or `{ kind: "external", sourcePackageId, resourceKind, resourceId }` for a dependency's resource. The resource whose key `Bind.resourceKey()` reads. |
| `grnFieldMounts?` | `{ parameterName, mountedResource, keyMappings: [{ grnKeyName, sourceKeyName }] }[]`. Fills the keys of a GRN field from the keys of another master data resource (or dependency resource id). |
| `grnKeyBindings?` | `{ parameterName, keyName, directive }[]`. Binds one key of a GRN field. |
| `rowScope?` | `{ kind: "allRows" }`, `{ kind: "matched", ancestor, direction, refType, property }`, or `{ kind: "fkFanout", childType, fkProperty }`. Controls which rows are included under each entry of an ancestor resource. |
| `locked?` | The settings of a namespace that dependent packages must not override, each path with the reason as text per locale, such as `{ exchangeScript: { ja: "...", en: "..." } }` (see [Overriding a dependency's namespace](#overriding-a-dependencys-namespace)). |

Build failures specific to resources: a child whose model is not the element model of the array field
(`arrayElementLocationMismatch`), an array field that holds no model (`arrayElementParentPropertyUnresolved`), an
unknown mount (`invalidMountPath`), a reference to a resource that was never included in the package
(`unresolvedResourceRef`), and `Source.parent(...)` with no ancestor to point at (`unresolvedParentBinding`).

## User data resources

A user data resource describes one GS2 per-player model and which properties its fields fill. Declare it with
`defineUserDataResource({ model, ... })` and include it in `definePackage({ userDataResources })` (or in a parent's
`children`).

```ts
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
```

A package whose types each need an inventory of their own can write the item model, the inventory, the user data and the
transforms once, as a function of the type. `example-box-stocks` makes two SimpleInventories of one namespace this way;
list what the function returns in the package as you would list definitions written out:

```ts
/**
 * A GS2-Inventory SimpleInventory that holds how many of each row of `type` a player owns, read into the type's `count`,
 * and the transforms that grant and consume a row of it.
 */
function simpleInventory(type: LocalDomainTypeDef) {
  const item = defineMasterDataResource({
    model: GS2.inventory.SimpleItemModel,
    mount: type,
    bindings: { name: Bind.domainProperty(Source.direct(type, "id")) },
  });
  const key = {
    namespaceName: OutputMap.resourceKey(),
    inventoryName: OutputMap.resourceKey(),
    userId: OutputMap.placeholder("#{userId}"),
  };
  const parameters = { item: { type: PT.ref(type) }, count: { type: PT.int32() } };
  return {
    inventory: defineMasterDataResource({
      model: GS2.inventory.SimpleInventoryModel,
      bindings: { name: Bind.static(type.name) },
      arrayChildren: { simpleItemModels: [item] },
    }),
    owned: defineUserDataResource({
      model: GS2.inventory.SimpleItem,
      linkedMaster: item,
      bindings: {
        count: Bind.domainProperties([Source.direct(type, "count")]),
        itemName: Bind.skip(),
        userId: Bind.skip(),
      },
    }),
    acquire: defineActionTransform(`Acquire${type.name}`, {
      category: "acquire",
      parameters,
      outputs: [
        {
          kind: "direct",
          actionName: "Gs2Inventory:AcquireSimpleItemsByUserId",
          resource: item,
          parameterMappings: {
            ...key,
            "acquireCounts[0].itemName": OutputMap.parameter("item"),
            "acquireCounts[0].count": OutputMap.parameter("count"),
          },
        },
      ],
    }),
    consume: defineActionTransform(`Consume${type.name}`, {
      category: "consume",
      parameters,
      outputs: [
        {
          kind: "direct",
          actionName: "Gs2Inventory:ConsumeSimpleItemsByUserId",
          resource: item,
          parameterMappings: {
            ...key,
            "consumeCounts[0].itemName": OutputMap.parameter("item"),
            "consumeCounts[0].count": OutputMap.parameter("count"),
          },
        },
      ],
    }),
  };
}

const BoxKey = defineDomainType("BoxKey", {
  properties: { count: PT.int64().userData().required() },
  localizedDisplay: text("Box key", "A key that opens some of the gift boxes."),
});
const Ticket = defineDomainType("Ticket", {
  properties: { count: PT.int64().userData().required() },
  localizedDisplay: text("Ticket", "A ticket some of the gift boxes cost."),
});

const keys = simpleInventory(BoxKey);
const tickets = simpleInventory(Ticket);
```

```ts
export const exampleBoxStocks = definePackage({
  id: "example-box-stocks",
  version: "0.0.1",
  display: text("Box stocks", "Keys and tickets that open gift boxes."),
  dependencies: { [giftSale.packageId]: "*" },
  domainTypes: [BoxKey, Ticket, GiftBox],
  masterDataResources: [
    defineMasterDataResource({
      model: GS2.inventory.Namespace,
      bindings: { name: Bind.static("BoxStocks") },
      children: [keys.inventory, tickets.inventory],
    }),
  ],
  userDataResources: [keys.owned, tickets.owned],
  actionTransforms: [keys.acquire, keys.consume, tickets.acquire, tickets.consume],
  instances: [instance(BoxKey, "gold", {}), instance(Ticket, "festival", {})],
  // The gift shop's own box costs a gold key and two tickets besides its price.
  overlayInstances: [
    overlayInstance(GiftBox, "starter", { overrides: { boxKey: "gold", tickets: 2 } }),
  ],
});
```

| Field | Records |
| --- | --- |
| `model` | `GS2.<service>.<Model>`. Types `bindings`. |
| `linkedMaster?` | The `MasterDataResourceDef` (or `() => master` / resource id string) the model belongs to; the link supplies the model's identity independently of the mount. |
| `mount?` | The domain type handle whose rows the user data belongs to. |
| `bindings?` | The fields (see [Bindings](#bindings)). User data accepts `Bind.static`, `Bind.null`, `Bind.nulls`, `Bind.skip`, `Bind.domainProperty`, `Bind.domainProperties` and `Bind.domainPropertyKey`; other kinds fail with `invalidBindingValue`. |
| `domainPropertyBindings?` | Untyped field bindings for paths the catalog schema does not describe. |
| `existenceProperty?` | A `bool` property name that records whether the user data exists. |
| `arrayMembershipMappings?` | `{ parameterName, child, targetKeyProperty, targetProperty }[]`: a field that lists names; each row of `child` whose `targetKeyProperty` appears in the list gets `true` in `targetProperty`. |
| `grnRefBindings?` | `{ parameterName, grnFormat, keyMappings: [{ extractedKeyName, target, targetKeyProperty }] }[]`: reads keys out of a GRN field and matches them to rows of `target`. |
| `modelArrayDecodeBindings?` | `{ parameterName, target, targetListProperty, fieldMappings: [{ fieldName, targetProperty }], idSourceField? }[]`: decodes an array of GS2 models into an inline list property. |
| `elementProjectionBindings?` | `{ parameterName, target, entries: [{ selectors: [{ fieldName, value }], projections: [{ fieldName, targetProperty }] }] }[]`: picks array elements whose fields equal `selectors` and copies their fields into properties. |
| `transformDecodeBindings?` | `{ parameterName, target, targetListProperty, entries }[]`; signature only, not covered by this reference. |
| `keyProjectionBindings?` | `{ parameterName, target, targetProperty }[]`: copies a resolved key into a property without replacing its own binding. |
| `children?` | Child `UserDataResourceDef[]`. |

## Bindings

`bindings: { ... }` maps GS2 field names to directives. Nested objects follow nested fields: `{ platformSetting: { fake:
{ acceptFakeReceipt: ... } } }` binds the field path `platformSetting.fake.acceptFakeReceipt`. A field you leave out is
not bound.

| Directive | Value of the field |
| --- | --- |
| `Bind.static(value)` | A fixed JSON value. |
| `Bind.null()` | `null`. |
| `Bind.nulls(...parameterNames)` | An object with `Bind.null()` for each name; spread it into the record. |
| `Bind.skip()` | The field is not written: no value is sent to GS2 (master data) and the field is not read into a property (user data). |
| `Bind.domainProperty(source)` | The property `source` names. |
| `Bind.domainProperties(sources)` | User data: each of the properties `sources` names. Master data does not support it (see below). |
| `Bind.domainPropertyKey(source, suffix)` | User data only: the property's value with `suffix` appended, used as a key. The value is not written back. |
| `Bind.resourceKey()` | Master data only: the key of the resource set with `resourceLink`. |
| `Bind.placeholder(text)` | Master data only: `text` passed through unchanged, for example `#{userId}`. |
| `Bind.expression(expression)` | Master data only: an expression binding; its syntax is not covered by this reference. |

Some master data bindings pass `dsl build` but are refused by the editor and code generation: `Bind.domainProperties`
in any master data resource, and `Bind.domainProperty` or `Bind.expression` in a master data resource that is not
mounted on a domain type (such as a namespace). Such a resource accepts `Bind.static`, `Bind.null`, `Bind.nulls`,
`Bind.placeholder`, `Bind.skip` and `Bind.resourceKey`.

`Source` names a property relative to the resource that binds it:

| Member | Names |
| --- | --- |
| `Source.direct(target, propertyName)` | A property of the type (`LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DependencyDomainTypeRef`, or `inlineElementOf(...)`) the resource is mounted on. With a local definition, `propertyName` is type-checked. |
| `Source.parent(source)` | `source`, read one resource level up (the parent resource's mount). Nest it to go further up. |
| `Source.idRef(origin, [{ refPropertyName, target }, ...], propertyName)` | A property reached by following ref properties from `origin`. |
| `Source.dependencyResource(sourcePackageId, resourceKind, resourceId, source)` | Signature only; not covered by this reference. |

Presets that return a complete binding record for a common settings block:

| Function | Returns |
| --- | --- |
| `transactionSettingV2(overrides?)` | `{ distributorNamespaceId, enableParallelExecution }`, defaulting to the GRN `grn:gs2:{region}:{ownerId}:distributor:default` and `false` (actions run one at a time). Bind it to a namespace's `transactionSettingV2` field. |
| `scriptSetting(options?)` | `{ triggerScriptId, doneTriggerTargetType, doneTriggerScriptId, doneTriggerQueueNamespaceId }`. Omitted fields are `null`; `doneTriggerTargetType` defaults to `"none"`, and the asynchronous script fields are accepted only with `doneTriggerTargetType: "gs2_script"`. |
| `scriptGrn(namespaceName, scriptName)` | `grn:gs2:{region}:{ownerId}:script:<namespaceName>:script:<scriptName>`. |

```ts
masterDataResources: [
  defineMasterDataResource({
    model: GS2.exchange.Namespace,
    bindings: {
      name: Bind.static("GiftShop"),
      ...Bind.nulls(
        "acquireAwaitScript",
        "exchangeScript",
        "incrementalExchangeScript",
        "logSetting"
      ),
      transactionSettingV2: transactionSettingV2(),
    },
    locked: {
      enableDirectExchange: {
        ja: "ギフトボックスの Open がクライアントから直接交換するため",
        en: "The Open method of a gift box exchanges directly from the client",
      },
    },
    children: [GiftBoxRateModel],
  }),
],
```

## GS2-Script (Lua)

A GS2-Script script is a master data resource of `GS2.script.Script` under a `GS2.script.Namespace`. Another namespace
runs it through a script setting, such as an exchange namespace's `exchangeScript` or an inventory namespace's
`acquireScript` (`scriptSetting({ triggerScriptId: scriptGrn(namespaceName, scriptName) })`), or an action runs it
(`Gs2Script:InvokeScript`). Its `script` is the Lua text, bound with `Bind.static`. Write the Lua in `.lua` files, import
them with `?raw`, and put each script together with `luaScript`, which writes the names and values the DSL owns into the
script as constants, so that the Lua and the resources it names cannot drift apart:

```ts
import {
  Bind,
  defineMasterDataResource,
  definePackage,
  luaScript,
  scriptGrn,
  scriptSetting,
  transactionSettingV2,
} from "gs2-studio-dsl";
import { GS2 } from "gs2-studio-dsl/gs2";

import guardsLua from "./scripts/guards.lua?raw";
import keepOneCardLua from "./scripts/keep-one-card.lua?raw";
import useDrinkLua from "./scripts/use-drink.lua?raw";
```

```ts
// The scripts read these names from the constants luaScript writes, so the Lua and the resources cannot drift apart.
const SCRIPT_NAMESPACE = "GuardScript";
const USE_DRINK = "UseDrink";
const KEEP_ONE_CARD = "KeepOneCard";
const LOCK_NAMESPACE = "GuardLock";
const DRINK_RATE = "drink";

const useDrinkScript = luaScript({
  constants: {
    DRINK_RATE,
    LOCK_NAMESPACE,
    LOCK_SECONDS: 10,
    STAMINA: { namespaceName: "Energy", staminaName: "stamina" },
  },
  libs: [guardsLua],
  body: useDrinkLua,
});

const keepOneCardScript = luaScript({
  constants: {
    PIECES: { namespaceName: "Cards", inventoryName: "CardPiece" },
    PIECES_PER_CARD: 10,
  },
  body: keepOneCardLua,
});
```

The scripts' namespace has `transactionSettingV2()`, and so does each namespace whose script setting runs a script that
writes data: the actions a script issues with `transaction.execute` then run in a transaction GS2 starts with the script,
committed with the request that ran it, and their results come back to the client (`scriptTransactionResults`), whose GS2
SDK applies them to its cache. The whole package: the scripts' namespace, a GS2-Lock namespace for their mutexes, and the
namespaces that run the scripts:

```ts
export const exampleScriptGuards = definePackage({
  id: "example-script-guards",
  version: "0.0.1",
  masterDataResources: [
    // The scripts' namespace commits what a script's transaction.execute issues with the request that runs the script.
    defineMasterDataResource({
      model: GS2.script.Namespace,
      bindings: {
        name: Bind.static(SCRIPT_NAMESPACE),
        ...Bind.nulls("logSetting"),
        transactionSettingV2: transactionSettingV2(),
      },
      children: [
        defineMasterDataResource({
          model: GS2.script.Script,
          bindings: {
            name: Bind.static(USE_DRINK),
            description: Bind.static(
              "Uses a drink one at a time, while the stamina is below its maximum."
            ),
            script: Bind.static(useDrinkScript),
            // Names go back to GS2 as read; a numeric-looking one must stay a string.
            disableStringNumberToNumber: Bind.static(true),
          },
        }),
        defineMasterDataResource({
          model: GS2.script.Script,
          bindings: {
            name: Bind.static(KEEP_ONE_CARD),
            description: Bind.static(
              "Keeps one card of each kind and turns the others into pieces."
            ),
            script: Bind.static(keepOneCardScript),
            disableStringNumberToNumber: Bind.static(true),
          },
        }),
      ],
    }),
    defineMasterDataResource({
      model: GS2.lock.Namespace,
      bindings: { name: Bind.static(LOCK_NAMESPACE), logSetting: Bind.null() },
    }),
    // GS2 runs the exchange script before the exchange of each rate model here, the snack's as well.
    defineMasterDataResource({
      model: GS2.exchange.Namespace,
      bindings: {
        name: Bind.static("DrinkShop"),
        exchangeScript: scriptSetting({ triggerScriptId: scriptGrn(SCRIPT_NAMESPACE, USE_DRINK) }),
        ...Bind.nulls("acquireAwaitScript", "incrementalExchangeScript", "logSetting"),
        transactionSettingV2: transactionSettingV2(),
      },
      children: [DRINK_RATE, "snack"].map(name =>
        defineMasterDataResource({
          model: GS2.exchange.RateModel,
          bindings: { name: Bind.static(name), timingType: Bind.static("immediate") },
        })
      ),
    }),
    defineMasterDataResource({
      model: GS2.inventory.Namespace,
      bindings: {
        name: Bind.static("Cards"),
        acquireScript: scriptSetting({
          triggerScriptId: scriptGrn(SCRIPT_NAMESPACE, KEEP_ONE_CARD),
        }),
        ...Bind.nulls(
          "consumeScript",
          "overflowScript",
          "simpleItemAcquireScript",
          "simpleItemConsumeScript",
          "bigItemAcquireScript",
          "bigItemConsumeScript",
          "logSetting"
        ),
        // The cards and the pieces the acquire script adds commit together.
        transactionSettingV2: transactionSettingV2(),
      },
    }),
  ],
});
```

### Lua helpers

| Function | Returns |
| --- | --- |
| `luaLiteral(value)` | `value` (a `LuaValue`: a string, a finite number, a boolean, `null`, a list or a plain object of these) as a Lua literal: a string in single quotes with quotes, backslashes and control characters escaped (`\n`, `\r`, `\t`, other control characters as three-digit decimal escapes); a number; `true` / `false`; `nil`; a table, `{ 'a', 'b' }` for a list and `{ name = 'a' }` for an object, whose keys that are not Lua names (reserved words such as `end` and `goto` included) are written `['key'] = ...`. A table stays on one line up to 80 characters, and otherwise takes one entry per line. It throws, while the DSL evaluates, on `undefined`, a number that is not finite, `null` in a list (`ipairs` and `#` stop at a `nil`), an object that is not plain (a `Date`, a `Map`, a class instance), a table that contains itself, and a lone UTF-16 surrogate. |
| `luaScript({ constants?, libs?, body, replace? })` | The script: a `local <name> = <luaLiteral(value)>` line for each entry of `constants`, in order, then each of `libs` and then `body`, joined with line breaks. `replace` maps a marker to Lua text (write a value with `luaLiteral`); each marker must occur exactly once in the libs and the body together, and is replaced where it occurs. It throws on a constant name that is no Lua name, a marker that occurs another number of times or overlaps another, and a part that is not text. |

`luaScript` puts the libs and the body in one chunk, so a lib's `local function` is visible to the body. A lib comes after
the constants and reads them as the body does. Prefer constants to markers: a marker is for Lua text the DSL computes
whole, such as table entries.

### What dsl build and project check check

`dsl build` (and `materialize` of a package) refuses a package whose `GS2.script.Script` has a static `script` that
GS2-Script would not load, with the problem kind `luaScriptSyntax`: the script's name, the line and column, the reason, and
the line itself. Lines count in the script as deployed: the constants, the libs and the body that `luaScript` put
together. `project check` reports the same as an `[error]` for every script a package's deploy template sends, whichever
package, overlay or binding writes it. Both read the script as GS2-Script does: Lua 5.1 with the `goto` statement and
labels of Lua 5.2 (gopher-lua 1.1.1), where `goto` is a reserved word. Later Lua syntax (`//`, bit operators, `<const>`)
does not load, and a string escape Lua 5.1 lacks stands for its character: `'\x41'` is `x41`, not `A`. They also refuse
what GS2-Script's compiler refuses before the script runs: `break` outside a loop, and `...` outside a function that takes
`...`. Whether a `goto` reaches
a visible label, and the compiler's limits (such as 200 locals in a function), are left to GS2, which refuses such a
script when a request first runs it.

### The script's environment

GS2-Script gives a script these globals:

| Global | Is |
| --- | --- |
| `args` | The request's values, decoded from JSON: for an exchange script `args.userId`, `args.rateModel`, `args.count` and `args.config`; for an acquire script `args.userId`, `args.namespace`, `args.inventory`, `args.acquireItemName`, `args.acquireCount` and `args.itemSets` (left out when the player holds none of the item). `args.config` is a list of `{ key, value }` entries, in the order the client sent them: look an entry up with `ipairs`, not as `args.config.<key>`. Unless the script's `disableStringNumberToNumber` is `true`, a string in `args` that looks like a number becomes a number; set it to `true` when names and ids go back to GS2. |
| `result` | What the script returns, set as a global (a top-level `return` ends the script). Its fields depend on what runs the script: for an exchange script `{ permit }` (`rate` multiplies the exchange's acquire actions; leave it out), for an acquire script `{ permit, overrideAcquireCount? }` (the number of items GS2 adds instead of the requested count). |
| `gs2('<service>')` | The GS2 API of a service, whose methods are the API's names in snake case (`lock_by_user_id` of `gs2('lock')`): each takes a request table with the API's fields and returns `{ isError, statusCode, errorMessage, result }`. Check `isError` before you read `result`. |
| `transaction.execute({ verifyActions?, consumeActions?, acquireActions? })` | Adds actions to the transaction GS2 starts for the script. Build each action with `transaction.service('<service>').<verify|consume|acquire>.<method>({ ... })`. GS2 starts the transaction only when it has consume or acquire actions: verify actions alone are dropped, so a script that only checks reads the data itself and decides `permit`. |
| `fail(status, message)` | Ends the script and fails the request with `status`: `'BadRequest'` / `400`, `'Unauthorized'` / `401`, `'NotFound'` / `404`, `'Conflict'` / `409`, `'BadGateway'` / `502`, `'ServiceUnavailable'` / `503`; any other status is 500. |
| `util` | `util.json_to_table(text, disableStringNumberToNumber?)`, `util.table_to_json(table)`, `util.uuid()`, `util.split(text, separator)` and `util.random()`, each returning `{ isError, statusCode, errorMessage, result }`: the value is `result` (`util.uuid().result`). |
| `os.time()`, `os.date(...)`, `string`, `table`, `math` | As in Lua 5.1, except `os.time()`: it returns the seconds of GS2's clock for the request (its time offset included) and takes no date, so `os.time({ ... })` returns the current time as well. |
| `print(value)` | Writes one value to the script's output, which GS2 returns with the script's result; further arguments are ignored. |

`error`, `assert`, `pcall`, `xpcall`, `select`, `unpack`, `require`, `loadstring`, `dofile`, `loadfile`, `setfenv`,
`getfenv` and `module` are `nil`, and so are `os.execute`, `os.exit`, `os.getenv`, `os.remove` and `os.rename`: end a
script with `fail(...)`. A request whose master data GS2-Distributor fixes at a time runs the version of each script
deployed before that time.

### Writing a script

- A script a namespace runs before an action runs before that action on every model of the namespace: an exchange
  script before the exchange of every rate model, a showcase's buy script before every display item. Let the others
  through first (`if args.rateModel.name ~= DRINK_RATE then return true end` in a function that decides `permit`).
- Tell a refusal from a failure. `permit = false` tells the game the request is not allowed, and retrying it does not
  help. When a read the decision needs fails (an error other than the 404 that means "none"), end with
  `fail(response.statusCode, response.errorMessage)`, so that the game gets the failure and may try again.
- Change the player's own data that the game shows (items, currency, stamina) with `transaction.execute`: the client's
  SDK learns only of the actions the script's transaction ran. A direct write through `gs2(...)` (a GS2-Lock mutex, a
  write whose result the script branches on, another player's data) does not reach the client's cache; the game sees it
  when it reads again.
- Take a GS2-Lock mutex (`gs2('lock').lock_by_user_id`, with `util.uuid().result` as its `transactionId` and a `ttl` in
  seconds) when two requests of one player at once would both pass a check that only one should: GS2 returns 409
  while another request holds it. Keep it only when the script permits: the action writes after the script returns,
  so let the `ttl` end the mutex. On every other path, a refusal or a `fail`, release it first
  (`gs2('lock').unlock_by_user_id` with the same `transactionId`), or it refuses the player's next request until it
  expires. Make the lock namespace in the package (`defineMasterDataResource({ model: GS2.lock.Namespace, ... })`).
- A Lua table without entries cannot tell a list from an object: leave an empty list out of a request or a result.

```lua
-- Shared by the scripts of the package, after the constants luaScript puts before it.

-- Takes the player's mutex `property_id` for LOCK_SECONDS. Returns the mutex, or nil when another request of the player
-- holds it. A script that permits leaves it to expire: the action writes after the script returns.
local function lock(user_id, property_id)
    local mutex = {
        namespaceName = LOCK_NAMESPACE,
        propertyId = property_id,
        userId = user_id,
        transactionId = util.uuid().result,
    }
    local locked = gs2('lock').lock_by_user_id({
        namespaceName = mutex.namespaceName,
        propertyId = mutex.propertyId,
        userId = mutex.userId,
        transactionId = mutex.transactionId,
        ttl = LOCK_SECONDS,
    })
    if not locked.isError then
        return mutex
    end
    if locked.statusCode == 409 then
        return nil
    end
    fail(locked.statusCode, locked.errorMessage)
end

-- A script that does not permit releases the mutex, which would otherwise refuse the player's next request until it expires.
local function unlock(mutex)
    gs2('lock').unlock_by_user_id(mutex)
end
```

```lua
-- exchangeScript of the drink shop. GS2 runs it before the exchange of every rate model of the namespace, so it lets every
-- rate model but the drink through. A player uses one drink at a time, and only while the stamina is below its maximum.

local function permitted()
    if args.rateModel.name ~= DRINK_RATE then
        return true
    end
    if args.count ~= 1 then
        return false
    end
    local mutex = lock(args.userId, DRINK_RATE)
    if mutex == nil then
        return false
    end
    -- GS2-Stamina makes a player's stamina when it is first read, so any error is a failure to read it: fail, so that the
    -- client gets a failure it may retry instead of a refusal (permit = false) it must not.
    local read = gs2('stamina').get_stamina_by_user_id({
        namespaceName = STAMINA.namespaceName,
        staminaName = STAMINA.staminaName,
        userId = args.userId,
    })
    if read.isError then
        unlock(mutex)
        fail(read.statusCode, read.errorMessage)
    end
    if read.result.item.value >= read.result.item.maxValue then
        unlock(mutex)
        return false
    end
    return true
end

-- Only permit: a rate in the result would multiply what the drink gives.
result = { permit = permitted() }
```

```lua
-- acquireScript of the card inventory. GS2 runs it before it adds cards to a player's inventory. A player keeps one card of
-- each kind; every other card of the acquisition becomes PIECES_PER_CARD pieces of its kind.

local owned = false
-- GS2 leaves itemSets out when the player holds none of the kind.
for _, item_set in ipairs(args.itemSets or {}) do
    if item_set.itemName == args.acquireItemName and item_set.count > 0 then
        owned = true
    end
end
local keep = owned and 0 or 1
local duplicates = args.acquireCount - keep
if duplicates > 0 then
    -- transaction.execute, not a direct gs2() call: the pieces join the transaction GS2 starts for the script, which
    -- commits with the acquisition, and the client's SDK applies its results to its cache.
    transaction.execute({
        acquireActions = {
            transaction.service('inventory').acquire.acquire_simple_items_by_user_id({
                namespaceName = PIECES.namespaceName,
                inventoryName = PIECES.inventoryName,
                userId = args.userId,
                acquireCounts = { { itemName = args.acquireItemName, count = duplicates * PIECES_PER_CARD } },
            }),
        },
    })
end
-- GS2 adds this many cards instead of the acquireCount the request asked for.
result = { permit = true, overrideAcquireCount = keep }
```

## Action programs and arguments

An action model entry (an element of `acquireActions`, `consumeActions`, ...) gets its action from an
`ActionProgram`:

| Member | The action |
| --- | --- |
| `ActionProgram.transform(transform, args)` / `ActionProgram.transform(transformPackageId, transformId, args)` | The actions an action transform (a local `ActionTransformDef`/thunk, or a dependency's package id and transform id) produces for `args`. |
| `ActionProgram.transformEntry(transform, args)` / `ActionProgram.transformEntry(transformPackageId, transformId, args)` | One entry for `ActionProgram.transformEntries([...])`. |
| `ActionProgram.transformEntries(entries)` | Several transform calls. |
| `ActionProgram.domainProperty(source?)` | The actions held in an action property (`PT.listOf(PT.acquireAction())`, ...). |
| `ActionProgram.concrete(actionName, requestBindings)` | A GS2 action named directly, with its request fields bound by `Bind.*`. |

`Arg` gives the arguments of a transform call:

| Member | Argument value |
| --- | --- |
| `Arg.static(parameterName, value)` | A fixed JSON value. A value that is not JSON throws while the DSL evaluates. |
| `Arg.domainProperty(parameterName, source)` | A property (see `Source`). |
| `Arg.placeholder(parameterName, text)` | `text` passed through unchanged, for example `#{slot}`. |
| `Arg.actionTransformRef(parameterName, transform, args)` / `Arg.actionTransformRef(parameterName, transformPackageId, transformId, args)` | A nested transform call. |
| `Arg.actionLiteral(parameterName, value)` | Signature only; not covered by this reference. A value that is not JSON throws, as for `Arg.static`. |

A transform of this package is called with its handle (`ActionTransformDef` or `() => transform`). A
dependency's transform is called with `dep.transformProgram(name, args)`, which returns the same program as
`ActionProgram.transform`; `args` maps each parameter name to the `source` an `Arg.*` helper would produce
(`{ kind: "static", value }`, `{ kind: "domainProperty", source }`, ...). A property is named through a `Source`, unlike
the `{ kind: "domainProperty", propertyName }` of `dep.transformCall` (see [Overlay types](#overlay-types)). The
parameter names are checked against the dependency's surface by `tsc` and while the DSL evaluates. Unlike `Arg.static`,
a `static` value that is not JSON is not refused while the DSL evaluates; `dsl build` refuses it later.

`example-gift-shop` fills the `acquireActions` of a rate model with `example-inventory`'s `AcquireItem`, and its
`consumeActions` with the actions the box's `cost` property holds:

```ts
const GiftBoxRateModel = defineMasterDataResource({
  model: GS2.exchange.RateModel,
  mount: GiftBox,
  bindings: {
    name: Bind.domainProperty(Source.direct(GiftBox, "id")),
  },
  arrayChildren: {
    acquireActions: [
      defineMasterDataResource({
        model: GS2.transaction.AcquireAction,
        mount: GiftBox,
        actionProgram: inventory.transformProgram("AcquireItem", {
          itemName: {
            kind: "domainProperty",
            source: Source.parent(Source.direct(GiftBox, "item")),
          },
          count: {
            kind: "domainProperty",
            source: Source.parent(Source.direct(GiftBox, "count")),
          },
        }),
      }),
    ],
    consumeActions: [
      defineMasterDataResource({
        model: GS2.transaction.ConsumeAction,
        mount: GiftBox,
        actionProgram: ActionProgram.domainProperty(Source.parent(Source.direct(GiftBox, "cost"))),
      }),
    ],
  },
});
```

## Action transforms

`defineActionTransform(name, spec)` declares a transform: typed parameters in, GS2 actions out. Include it in
`definePackage({ actionTransforms: [...] })`.

```ts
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
```

| Field | Records |
| --- | --- |
| `category` | `"verify" \| "consume" \| "acquire"`: the transaction phase of the produced actions. |
| `parameters?` | `{ [name]: { type, description?, required? } }`. `type` is a primitive, enum, `ref` or action type, or a list of one; `required` defaults to `true`. An inline or inline element type fails with `unsupportedTransformParameterType`. |
| `outputs` | Array of direct outputs (`{ kind: "direct", actionName, resource?, parameterMappings?, conditions? }`) or delegation outputs (`{ kind: "delegation", target, arguments?, conditions? }`). Outputs built in a helper or with `flatMap` need the annotation `ActionTransformOutputSpec[]` ([Exported types](#exported-types)). |

A transform's actions go only where actions of its `category` go. The type of the GS2 field decides which, not its name:
an action list of a master data resource is filled by child resources whose `model` is that type, and an action property
holds that kind of action.

| `category` | GS2 field type (child `model`) | Fields of that type, for example | Action property |
| --- | --- | --- | --- |
| `"acquire"` | `[]transaction::AcquireAction` (`GS2.transaction.AcquireAction`) | `acquireActions` of `exchange.RateModel` and `showcase.SalesItem`, `cancelAcquireActions` of `exchange.RateModel`, `completeAcquireActions` of `mission.MissionTaskModel`, `firstCompleteAcquireActions` and `failedAcquireActions` of `quest.QuestModel`, `readAcquireActions` of `inbox.GlobalMessage` | `PT.listOf(PT.acquireAction())` |
| `"consume"` | `[]transaction::ConsumeAction` (`GS2.transaction.ConsumeAction`) | `consumeActions` of `exchange.RateModel`, `quest.QuestModel` and `showcase.SalesItem`, `releaseConsumeActions` of `skillTree.NodeModel`, `missedReceiveReliefConsumeActions` of `loginReward.BonusModel` | `PT.listOf(PT.consumeAction())` |
| `"verify"` | `[]transaction::VerifyAction` (`GS2.transaction.VerifyAction`) | `verifyActions` of `exchange.RateModel`, `quest.QuestModel` and `showcase.SalesItem`, `releaseVerifyActions` of `skillTree.NodeModel`, `verifyCompleteConsumeActions` of `mission.MissionTaskModel` (verify actions, despite its name) | `PT.listOf(PT.verifyAction())` |

A delegation output calls a transform of the same category (`delegationCategoryMismatch` otherwise). A transform of
another category in a master data resource's `actionProgram` or in an `actionPropertyTransforms` entry is an error:
`dsl build` saves the package and prints it as an `[error]` line, such as `The transform makes consume actions, but
"actionProgram" takes acquire actions.` or `the action transform AcquireItem of example-inventory added to "cost" makes
acquire actions, but "cost" holds consume actions`. Fix it before you deploy: use a transform of the category the place
takes, or move the transform to a place that takes its category. Read a dependency's transform's category in
`actionTransformSignatures.<Name>.category` of its surface.

A direct output's `parameterMappings` maps each request field of the action to its value, made with `OutputMap`. Field
paths may index arrays: `{ "acquireCounts[0].count": OutputMap.parameter("count") }`.

| Helper | The request field's value |
| --- | --- |
| `OutputMap.parameter(parameterName)` | The value of a parameter of the transform. |
| `OutputMap.static(value)` | A fixed JSON value. |
| `OutputMap.resourceKey()` | The target resource's key. Needs a target `resource`; top-level fields only. |
| `OutputMap.placeholder(text)` | `text` passed through unchanged, for example `#{userId}`. |
| `OutputMap.mountedResourceProperty(resource, keyPropertyName?)` | A value of the resource's mount; not covered further by this reference. |

Direct output `resource` is a local resource handle (or `() => resource`), or
`{ kind: "external", sourcePackageId, resourceKind, resourceId }` for a dependency's resource.

An output's `conditions` is `{ sourceParameter, operator, value }[]`: produce the output only when every parameter
compares to its `value` with its `operator` (`"eq"`, `"neq"`, `"gt"`, `"gte"`, `"lt"`, `"lte"`). `"gt"`, `"gte"`, `"lt"`
and `"lte"` apply only to numeric parameters; list and action parameters cannot be condition sources.

Conditions are decided when GS2 Studio builds the master data to deploy (`dsl build`, `project check` and
`deploy generate`), once for each row whose resource calls the transform, from the arguments that row gives. A delegation
output's conditions apply to every action the transform it calls produces for it. An output whose conditions do not hold,
or whose condition parameter gets no argument, is left out of the row's actions. A condition on an argument whose value
exists only when GS2 runs the action, a `placeholder` such as `#{userId}` or a `config` key, cannot be decided: the build
reports `the condition of output <n> (<action>) depends on runtime argument "<parameter>"` as an error, and the package
cannot be deployed until the condition uses an argument the row gives. `deploy generate` writes each row's actions into
`<packageId>.yaml`, where you can see which outputs a row got.

A delegation output's `target` is the transform it calls: a local `ActionTransformDef` (or `() => transform`), or
`{ transformPackageId, transformId }` for a dependency's. Its `arguments` maps each parameter of the target to
`{ kind: "parameter", sourceParameter }` (a parameter of this transform) or `{ kind: "static", value }`.

A local resource referred to by an output must be part of the package (`unresolvedResourceRef` / `invalidResourceRef`).

### Bundling several actions

To add several actions to one property of one type, write `calls`
([Several calls on one property](#several-calls-on-one-property)). For actions that several types or packages add
together, such as the rewards of one bonus, define one transform whose delegation outputs call the transform of each action. A condition on each output leaves out the actions a row does not use: `gt 0` for a count and
`neq ""` for an optional row id. `example-gift-sale`'s `GrantBonus` grants coins and an item through
`example-inventory`'s `AcquireItem`; called with `coins` 0 and no `item`, it produces no action:

```ts
// A bonus that grants several rewards at once: one transform, so that one action property can take it. Each reward is a
// delegation output that calls inventory's AcquireItem; an output whose conditions do not all hold is left out, so a
// bonus with no coins or no item grants only the rest. The outputs are built outside defineActionTransform, so they need the
// ActionTransformOutputSpec[] annotation.
const acquireItem = {
  transformPackageId: inventory.packageId,
  transformId: inventory.transformId("AcquireItem"),
};

const bonusOutputs: ActionTransformOutputSpec[] = [
  {
    kind: "delegation",
    target: acquireItem,
    conditions: [{ sourceParameter: "coins", operator: "gt", value: 0 }],
    arguments: {
      itemName: { kind: "static", value: "coin" },
      count: { kind: "parameter", sourceParameter: "coins" },
    },
  },
  {
    kind: "delegation",
    target: acquireItem,
    conditions: [
      { sourceParameter: "item", operator: "neq", value: "" },
      { sourceParameter: "itemCount", operator: "gt", value: 0 },
    ],
    arguments: {
      itemName: { kind: "parameter", sourceParameter: "item" },
      count: { kind: "parameter", sourceParameter: "itemCount" },
    },
  },
];

const GrantBonus = defineActionTransform("GrantBonus", {
  category: "acquire",
  parameters: {
    coins: { type: PT.int32() },
    item: { type: PT.ref(inventory.type("Item")), required: false },
    itemCount: { type: PT.int32(), required: false },
  },
  outputs: bonusOutputs,
});
```

## Delegated actions

A delegated action gives a domain type a method that runs a GS2 action of one of the package's resources. UI buttons
call it by method name. Register it on the type (`delegatedActions: { Method: def }`), on an inline element, or on the
package (`definePackage({ delegatedActions: [{ target, methodName, action }] })`, where `action` is the
`DelegatedActionDef`); the package form also accepts a
dependency's type, and the package then hosts the method on a local overlay of that type.

```ts
delegatedActions: [
  {
    target: GiftBox,
    methodName: "Open",
    action: {
      targetActionKey: "Gs2Exchange:RateModel.Exchange",
      targetResource: GiftBoxRateModel,
      parameterOverrides: [{ parameterName: "count", source: { kind: "static", value: 1 } }],
    },
  },
],
uiComponents: [
  defineUiComponent(GiftBox, {
    items: [
      UiItem.templateLabel("ContentsLabel", "{count} x {item}", {
        count: UiSource.prop("count"),
        item: UiSource.prop("item"),
      }),
      UiItem.buttonAction("OpenButton", "Open"),
    ],
  }),
```

`Gs2Exchange:RateModel.Exchange`, as in the example, runs the rate model's consume actions and acquire actions in one
GS2 transaction when the namespace sets `transactionSettingV2()`: a refused payment grants nothing, so the game needs
no step of its own to undo one.

`DelegatedActionDef`:

| Field | Meaning |
| --- | --- |
| `targetActionKey` | The catalog action, `Gs2<Service>:<Model>.<Method>`. |
| `targetResource` | A master or user data resource handle (or `() => resource`) of this package. A resource of another package fails with `invalidDelegatedActionResourceRef`. When the resource's definition reads the host type back, a thunk on the type still leaves `tsc` with TS7022/TS7023 (the thunk defers the value, not its type): register the method on the package instead. |
| `parameterOverrides?` | `{ parameterName, source }[]`. `source` is `{ kind: "static", value }`, `{ kind: "domainProperty", propertyName }` (a property of the host type), `{ kind: "actionLiteral", value }` or `{ kind: "listEntries", entries }` (a list parameter, such as `config`; see [Passing a row's values to a dependency's rate model](#passing-a-rows-values-to-a-dependencys-rate-model)). Parameters you do not override are left to the generated method's caller. |

Registering on a type the package does not include in `domainTypes` fails with `domainTypeDefinitionNotRegistered`.

### Passing a row's values to a dependency's rate model

`{ kind: "listEntries", entries }` gives a list parameter one element per entry:

| Entry | Element |
| --- | --- |
| `{ kind: "value", source }` | One value of the element type, for a list of strings, numbers or bools. |
| `{ kind: "fields", fields: [{ name, source }, ...] }` | An element with those fields, for a list of models, such as the `key` and `value` of a `config` entry (`[]transaction::Config`). |

Each `source` is `{ kind: "static", value }`, a fixed value (a field takes a string, number, bool or `null`), or
`{ kind: "domainProperty", propertyName }`, the value of the host row's property when the generated method runs:
`"id"`, a property of the host type, or for a dependency's type a published property name or id. Give a field a
property of the field's type: a number property for the string `value` of a `config` entry passes `dsl build` and fails
to compile in Unity.

`Gs2Exchange:RateModel.Exchange` takes `config`, and GS2-Exchange replaces each `#{<key>}` in the rate model's actions
with the `value` of the entry with that `key` when the player exchanges. A rate model mounted on a dependency's type
(`mount: dep.type("<Type>")`) gets a value of the row it is exchanged for this way:

1. Write `#{<key>}` where the action needs the value: `{ kind: "placeholder", value: "#{<key>}" }` in
   `dep.transformProgram`, or `Arg.placeholder(parameterName, "#{<key>}")`.
2. Register the delegated action in the package form with `target: dep.type("<Type>")`, and give `config` one
   `fields` entry per key, its `value` from the row's property.

Master data cannot hold a value that differs between players, so this is how such a rate model gets a user data
property of the row, such as the `propertyId` of a character a player owns. A button cannot set `config` itself: give
it in `parameterOverrides`.

`example-item-sample` gives every row of `example-inventory`'s `Item` a rate model that grants one of the item, and a
button that exchanges it. It passes the row's `id`, which the rate model could also bind itself; a user data property
is passed the same way:

```ts
import {
  Bind,
  defineMasterDataResource,
  definePackage,
  defineUiComponent,
  dependencyPackage,
  type LocalizedDisplay,
  Source,
  transactionSettingV2,
  UiItem,
  UiSource,
} from "gs2-studio-dsl";
import { GS2 } from "gs2-studio-dsl/gs2";

import inventorySurface from "./surfaces/example-inventory.json" with { type: "json" };

function text(label: string, description: string): LocalizedDisplay {
  return { en: { label, description } };
}

const inventory = dependencyPackage(inventorySurface);
const Item = inventory.type("Item");

// One rate model for each row of the dependency's Item. Its acquire action names the item as `#{itemName}`, which
// GS2-Exchange replaces with the value of the `config` entry whose key is `itemName` when the player exchanges.
const SampleRateModel = defineMasterDataResource({
  model: GS2.exchange.RateModel,
  mount: Item,
  bindings: { name: Bind.domainProperty(Source.direct(Item, "id")) },
  arrayChildren: {
    acquireActions: [
      defineMasterDataResource({
        model: GS2.transaction.AcquireAction,
        mount: Item,
        actionProgram: inventory.transformProgram("AcquireItem", {
          itemName: { kind: "placeholder", value: "#{itemName}" },
          count: { kind: "static", value: 1 },
        }),
      }),
    ],
  },
});

export const exampleItemSample = definePackage({
  id: "example-item-sample",
  version: "0.0.1",
  display: text("Item samples", "A button on every item that grants one of it."),
  dependencies: {
    [inventory.packageId]: "*",
  },
  masterDataResources: [
    defineMasterDataResource({
      model: GS2.exchange.Namespace,
      bindings: {
        name: Bind.static("ItemSample"),
        ...Bind.nulls(
          "acquireAwaitScript",
          "exchangeScript",
          "incrementalExchangeScript",
          "logSetting"
        ),
        transactionSettingV2: transactionSettingV2(),
      },
      children: [SampleRateModel],
    }),
  ],
  // The package form hosts the method on this package's overlay of the dependency's Item. The generated method fills
  // `config` with one entry: the key `itemName` and, as its value, the `id` of the row its handler holds. It takes the
  // exchange's `count` from its caller, the button below.
  delegatedActions: [
    {
      target: Item,
      methodName: "TakeSample",
      action: {
        targetActionKey: "Gs2Exchange:RateModel.Exchange",
        targetResource: SampleRateModel,
        parameterOverrides: [
          {
            parameterName: "config",
            source: {
              kind: "listEntries",
              entries: [
                {
                  kind: "fields",
                  fields: [
                    { name: "key", source: { kind: "static", value: "itemName" } },
                    { name: "value", source: { kind: "domainProperty", propertyName: "id" } },
                  ],
                },
              ],
            },
          },
        ],
      },
    },
  ],
  uiComponents: [
    defineUiComponent(Item, {
      items: [UiItem.buttonAction("SampleButton", "TakeSample", { count: UiSource.lit(1) })],
    }),
  ],
});
```

## UI components

`defineUiComponent(target, { items })` declares the generated UI of a type and is included in
`definePackage({ uiComponents: [...] })`. `target` is a domain type handle (`LocalDomainTypeDef`,
`OverlayDomainTypeDef`, `DependencyDomainTypeRef` — the package hosts it on a local overlay), or
`inlineElementOf(...)` for the elements of a list property. Each target has at most one UI component
(`duplicateUiComponentDefinition`).

```ts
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
```

Value sources (`UiSource`):

| Member | Source |
| --- | --- |
| `UiSource.prop(name)` | A property of the target, `"id"` included. |
| `UiSource.inheritedProp(propertyId)` | An inherited property by its published id, when no name is available. |
| `UiSource.lit(value)` | A literal `string`, `number`, `boolean` or `null`. |
| `UiSource.bandLower(target, tablePropertyName, position)`, `UiSource.bandUpper(...)` | A table band source for `gauge` bounds; the table's type must be single entry (`uiComponentTableBandSourceNotSingleEntry`). Otherwise not covered by this reference. |
| `UiSource.bandLowerById(typeId, tablePropertyId, position)`, `UiSource.bandUpperById(...)` | The same, by published ids. |
| `UiSource.rowProp(target, rowId, propertyName)` | A number or `bool` property of row `rowId` of another type, for `UiCond` operands only ([Another type's row](#another-types-row)). `target` is a domain type handle (`LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DependencyDomainTypeRef`, or a thunk `() => target`). |

Items (`UiItem`). Each takes a component class name first and an optional options object last. Every options object accepts
`name` and `description` ([Item options](#item-options)); the extra options of a kind are listed with it. Each item
becomes one generated Unity component that reads the row of its handler ([Rows in the game](#rows-in-the-game)); all but
`buttonAction` update whenever that row changes. No component writes to a `Text` or another UI element by itself: wire
`OnUpdate` to the element in the Inspector, and fill the target lists of `gauge`, `image`, `activeToggle` and
`interactable`.

Each generated component except `buttonAction` listens to its handler only while it is enabled, as its GameObject is
active: it subscribes when it is enabled, applying the row the handler holds, and unsubscribes when it is disabled.
An `activeToggle` that deactivates its own GameObject, or an ancestor of it, therefore stops listening and never
activates it again. Put an `activeToggle` on a GameObject that stays active, such as the parent of the GameObjects it
shows and hides or one of their siblings, and list those GameObjects in `_activeWhenTrue` and `_activeWhenFalse`; never
put it on a GameObject it hides. That GameObject must still be below the type's handler, which the component looks for
in its own GameObject and its ancestors. A component that another component hides is not affected: it reads the current
row again when it is shown. `interactable` changes only `interactable`, so it can sit on the `Button` it controls.

| Item | Arguments | The generated component |
| --- | --- | --- |
| `UiItem.label(className, source, options?)` | `source`: `UiSource.prop(...)` or `UiSource.lit(...)`. `options.fallbackText`: the text sent while the property has no value. | Sends the value as text through `OnUpdate` (`UnityEvent<string>`). A `timestamp` is written `yyyy-MM-dd HH:mm` in UTC, with no zone; other values are converted with `Convert.ToString`, so a list or inline element property does not show its contents. A `PT.localizedString` source sends the translation for the player's locale and sends again when the locale changes ([Localized text](#localized-text)); of the other items only `templateLabel` and the `UiCond` of `activeToggle` and `interactable` accept that source. |
| `UiItem.value(className, propertySource, options?)` | `propertySource`: `UiSource.prop(...)` of a property of a primitive type, a `ref`, or `"id"`. No literal. | Sends the value in its own C# type through `OnUpdate`: `UnityEvent<int>` for `int32`, `long` for `int64`, `float`, `double`, `bool`, `string`, `DateTime` for `timestamp`, and `string` for a `ref` or `"id"`. A missing value is sent as the type's default (`0`, `""`). `Select(value)` raises `OnSelect` with a value the game passes. Any other property type (`enum`, a list, an inline element) leaves the item out with a warning. |
| `UiItem.countdown(className, propertySource, options?)` | `propertySource`: `UiSource.prop(...)` of a `timestamp` property. No literal. `options.fallbackText`: the text sent while the property holds no time. `options.invalidateAtZero`: `true` when GS2 changes the row at that time without an action (a daily reset, an event's end), to read it again then. | Counts down to the time on GS2's clock for the player's session (UTC shifted by the access token's time offset) with GS2-Bind's `Gs2Countdown`, so code generation raises the Unity project's `io.gs2.bind` to 2026.11.3 or later, and a pin of `io.gs2.unity.sdk` / `io.gs2.csharp.sdk` the project has itself to 2026.11.12 / 2026.11.10 or later. Once a second, reading the clock each time, and again whenever the row changes, it sends the time left as text through `OnUpdate` (`UnityEvent<string>`: `m:ss`, `h:mm:ss` from an hour on) and in whole seconds through `OnRemaining` (`UnityEvent<TimeSpan>`), ending at `0:00`; `OnCounting` (`UnityEvent<bool>`) sends `true` when it starts. A time of 0 or before, or no value, is no time (GS2's next recovery of a full stamina): it sends the fallback text through `OnUpdate` and `false` through `OnCounting`, and nothing through `OnRemaining`. It reads the session from the scene's `Gs2HolderRuntimeContextProvider` (or the provider given to its `SetRuntimeProvider`) and warns once when there is none, counting on UTC alone. With `invalidateAtZero: true`, once it sends zero it calls `Invalidate()` on its `<Type>Handler`, once for each row and time: a new time (the next reset) or another row (the handler given other keys) is invalidated for again. When the row read again still holds the time just passed (GS2's clock behind the device's, or an event that has ended), it asks again 5 and then 30 seconds later, and then no more. Hidden when the time passes, it does so when shown again. Below a list's row it does not, since that tells the list the row is gone, and warns once. A package that uses it needs GS2 Studio 2026.12.12 or later. Any other property type leaves the item out with a warning. |
| `UiItem.templateLabel(className, template, sources, options?)` | `template` with `{key}` placeholders, or text per locale such as `{ ja: "残り {count} 個", en: "{count} left" }` ([Localized templates](#localized-templates)); `sources` maps each key to a source. Every placeholder needs exactly one source and every source a placeholder. `options.fallbackText`: the text sent while no row is loaded. | Sends `template` with each `{key}` replaced by its value through `OnUpdate` (`UnityEvent<string>`). A `PT.localizedString` source is replaced by the translation for the player's locale, and the text is sent again when the locale changes ([Localized text](#localized-text)). A template per locale is the one for the player's locale; without placeholders it is fixed text, such as a heading or a button caption, sent without waiting for a row. |
| `UiItem.image(className, source, imageMode, options?)` | `imageMode`: `"spriteResourcePath"`, `"addressableKey"`, `"url"` or `"assetReference"`. `options.fallback`: the reference used while the property has no value. | Calls `partial void ApplyImage(Image target, string reference)`, which the game implements in its own part of the class to load the image; `ImageMode` names the mode. The generated code loads nothing. |
| `UiItem.gauge(className, current, max, options?)` | Numeric sources. `options.min` accepts the same sources as `max` and defaults to 0; `options.clamp` (default `true`) keeps the fill between 0 and 1. | Sets `fillAmount` of its target `Image` to `(current - min) / (max - min)`, or 0 when that range is not positive, and warns once when that `Image` is not of Image Type Filled or has no sprite, which show no fill. A non-numeric source leaves the item out with a warning. |
| `UiItem.buttonAction(className, methodName, args?, options?)` | `methodName`: a delegated action of the target. `args` binds by name the parameters the action's generated method takes from its caller (for a dependency's action, its surface's `parameters`; see [Dependencies](#dependencies)); the sources are read when the button is clicked. | Calls the method for the row when its `Button` is clicked and ignores clicks while a call runs; then raises `OnCompleted`, or `OnFailed` on a GS2 error. It never disables the button: add an `interactable` item for that. When the action writes through GS2 (an exchange, a purchase, a quest, a mission or login reward, a friend request, a guild operation, a form save, and the like) and its result is not known, such as after a lost connection, the button keeps the action: the next click, or the retry `OnFailed` passes, sends it again with the values of the first click and the same duplication key, so GS2 carries it out once. `HasPendingRetry` and `OnPendingChanged` (`UnityEvent<bool>`) tell the game while it keeps one ([When an action fails](#when-an-action-fails)). Code generation then raises the Unity project's `io.gs2.bind` to the release that takes the key. After `OnFailed` it also sends the failure to the static event `Gs2StudioActionFailures.Failed`, where the scene receives the failures of buttons inside prefabs. |
| `UiItem.activeToggle(className, condition, options?)` | A `UiCond` condition. | Activates the GameObjects in `_activeWhenTrue` and deactivates those in `_activeWhenFalse` while the condition holds, and the reverse while it does not. List siblings or children, never the component's own GameObject or an ancestor of it (see above). |
| `UiItem.interactable(className, condition, options?)` | A `UiCond` condition. | Sets `interactable` of the `Selectable`s (such as a `Button`) in `_interactableWhenTrue` to the condition and of those in `_interactableWhenFalse` to its negation. |

Choose `label` for a value shown as text as it is, `templateLabel` for text with words around values, `countdown` for
the time left until a timestamp, and `value` for a value the game formats or uses itself (a number it animates). Sources read only the target row,
apart from the table band sources of `gauge`; a condition also reads the parent row with `UiCond.rowElement` and one row
of any type with `UiSource.rowProp`.

On a dependency's type, `UiSource.prop` reads the properties its surface publishes as well as those an overlay adds.
Whether the client holds a value follows each property's `bindingHint` (`types.<Type>.propertyDetails` of the
surface), as for your own properties ([Property modifiers](#property-modifiers)): an `assetDelivery` or `userData`
value reaches the client, a `masterData` value does too unless code generation warns that it cannot read it back from
the GS2 resource that holds it, and an item that shows a property with hint `none` shows its default.

`UiCond` builds the conditions of `UiItem.activeToggle` and `UiItem.interactable`:

| Member | Holds when |
| --- | --- |
| `UiCond.truthy(source)` | `source` is truthy: a `bool` that is true, a number that is not 0, a string that is not empty. An optional `timestamp` holds once it is set (0 reads as not set), at any time, past or future; a required one always holds. |
| `UiCond.eq`, `neq`, `gt`, `gte`, `lt`, `lte` `(lhs, rhs)` | The comparison of two sources holds. Either side may be `UiSource.rowProp(...)`. |
| `UiCond.and(...conditions)`, `UiCond.or(...conditions)`, `UiCond.not(condition)` | Combinations. Nesting is limited to 16 levels. |
| `UiCond.rowElement(parentTarget, listPropertyName)` | On a row listed under a parent row, the parent row's `bool` list property `listPropertyName` (`uiComponentRowElementListNotBoolList` for another kind of list) is true at this row's position in the list it is listed in (the binder's `ElementIndex`). The row reads the parent through the parent type's handler above it in the scene; when that handler holds another parent row, or the position is outside the list, it reads false. A login reward's day rows show whether that day was received with `UiCond.rowElement(LoginRewardCollection, "receivedSteps")`. No `UiCond` or `UiSource` counts the true entries of a list (such as how many days were received); count them from the parent's model in a script. |

A `PT.localizedString` operand reads the translation for the player's locale: `truthy`, `eq` and `neq` only
([Localized text](#localized-text)).

A button's `args` maps each parameter name to a `UiSource` (a property of the row, or a literal), read when the button is
clicked. `example-item-sample`'s delegated action leaves the exchange's `count` to its caller, so its surface lists
`count` under `types.Item.delegatedActions.TakeSample.parameters`, and the button gives it:

```ts
uiComponents: [
  defineUiComponent(Item, {
    items: [UiItem.buttonAction("SampleButton", "TakeSample", { count: UiSource.lit(1) })],
  }),
],
```

Rules: class names are PascalCase and unique among all UI components of the same target type; property names must exist
on the target (`uiComponentUnknownProperty`); a button's method must be a delegated action registered for the target or
published by its dependency (`uiComponentUnknownDelegatedAction`). `dsl build` also refuses a UI component whose target
type gets no Handler (see [Rows in the game](#rows-in-the-game)).

```ts
defineUiComponent(Item, {
  items: [
    UiItem.label("GiftMessageLabel", UiSource.prop("giftMessage")),
    UiItem.label("NameLabel", UiSource.prop("displayName")),
    UiItem.templateLabel("GiftTagLabel", "{name}: {message}", {
      name: UiSource.prop("displayName"),
      message: UiSource.prop("giftMessage"),
    }),
    UiItem.activeToggle("NameToggle", UiCond.truthy(UiSource.prop("displayName"))),
    UiItem.templateLabel(
      "CountLabel",
      { ja: "残り {count} 個", en: "{count} left" },
      { count: UiSource.prop("count") }
    ),
    UiItem.templateLabel(
      "HeadingLabel",
      { ja: "ギフトショップ", en: "Gift shop", "zh-Hant": "禮品店" },
      {}
    ),
    UiItem.value("GiftCountValue", UiSource.prop("count")),
  ],
}),
```

### Another type's row

`UiSource.rowProp(type, rowId, propertyName)` lets a condition read one row of another type, such as the coins a player owns
(`Item` row `"coin"`) while the component targets a gift box. `rowId` is the row's id; for a single-entry type, the
type name in lower case, even when nobody authors the row ([Keys and identity](#keys-and-identity); `"gamesettings"`
for `GameSettings`). For a single-entry type, `dsl build` refuses another id
(`uiComponentForeignRowSingleEntryIdMismatch`, whose `expectedId` names the id), as the type's handler can hold no
other row; it does so whenever it knows the id, which it does except for a dependency's type that a surface from an
older GS2 Studio re-exports. For another type it checks only that `rowId` is a valid row id, not that such a row exists.
The property must be a number or a `bool`. `type` may be the component's own target type, to compare with another of
its rows. When `type` is a dependency's type, the package hosts it on a local overlay (one `type:<Type>` ledger token;
build once with `--write-ledger`).

```ts
// Disables the box's Open button while the player owns fewer coins than the box costs. The coin row of
// inventory's Item is read from the Item Handler above this row in the scene.
UiItem.interactable(
  "AffordableInteractable",
  UiCond.gte(
    UiSource.rowProp(inventory.type("Item"), "coin", "count"),
    UiSource.prop("price")
  )
),
```

The generated component looks through every `<Type>Handler` above it in the scene, nearest first, and reads the row from the
first one whose model is the row `rowId`; place one handler set to each row the page reads above the components, typically
on the page root. Several rows of one type can sit there, as each component finds its own. It looks for the handlers when it is
enabled, so a handler placed above it later is seen once it is enabled again. It reads every property it needs from that row
at once and evaluates the condition again whenever its own row or any of those handlers changes. While no handler above it
holds the row, or while a property it reads has no value, the condition is unknown; it logs a warning once when no handler of
the type is above it, and once when all of them have loaded and none holds the row. While unknown, `interactable` makes every `Selectable` in both lists non-interactable, and `activeToggle` leaves its
targets as they are. `dsl build` refuses an unknown type or property and an invalid row id. Code generation leaves the item
out with a warning when the property is not a number or `bool`. `dsl build` refuses the component when `type` gets no
Handler, as code generation would refuse the project (see [Rows in the game](#rows-in-the-game)).

### Item options

`name` and `description` label the item in GS2 Studio's UI component editor and nowhere else: the editor lists the item
under its class name, shows `name` as its display name when it differs from the class name, names the item by `name` in
its problem messages, and shows `description` under it. Neither reaches the generated code or the game. Without `name`, the
item's name is the target type's name. Leave both out unless the editor's reader needs them.

The class name is what the generated code uses: the item becomes the C# class `<Type><className>` (`GiftBoxOpenButton`
for `buttonAction("OpenButton", ...)` on `GiftBox`) in the namespace of the type's handler followed by `.UI`, listed in
Unity's Add Component menu under `GS2 Studio/DomainType/<Type>/<Kind>/<className>`. A surface lists a type's items by
`className` alone (`types.GiftBox.uiComponents.OpenButton`), so prefix `<Type>` to find the class in Unity.

`<Type>` is the type's generated name, the one its `<Type>Handler` has (see `types.<Type>.generatedHandlers` of a
surface): the type's name or, when an overlay in any package of the project renames the type, the overlay's name
(that of the overlay furthest from the type's declaration, when overlays that build on each other rename it). That
rename changes the classes of every item on the type, a dependency's included, also when the surface you read was
written before it: if your package renames `GiftBox` to `Present`, `GiftBoxOpenButton` becomes `PresentOpenButton`.
An item on the elements of an inline element list (`inlineElementOf(Host, "listProp")`) puts the list property's name
in PascalCase between them: `<Host><ListProp><className>`; a nested list puts the name of each list on the path.

```ts
uiComponents: [
  defineUiComponent(GiftBox, {
    items: [
      UiItem.templateLabel("PriceLabel", "{price} coins", { price: UiSource.prop("price") }),
      // name and description label the item in GS2 Studio's editor only.
      UiItem.value("PriceValue", UiSource.prop("price"), {
        name: "Price (number)",
        description: "Sends the price as an int for the game to format.",
      }),
      // Disables the box's Open button while the player owns fewer coins than the box costs. The coin row of
      // inventory's Item is read from the Item Handler above this row in the scene.
      UiItem.interactable(
        "AffordableInteractable",
        UiCond.gte(
          UiSource.rowProp(inventory.type("Item"), "coin", "count"),
          UiSource.prop("price")
        )
      ),
    ],
  }),
],
```

### Rows in the game

A UI component describes the components of one row. It makes no list, prefab or scene: the game places the generated
components in its own UI, below a handler that holds the row. Each component uses the nearest `<Type>HandlerBase` above
it in the hierarchy; without one it logs a warning and does nothing. Code generation writes these handlers for each type
that a resource it reads rows from mounts: a user data resource, or a master data resource of a model other than a namespace
(a namespace is deploy settings, not rows). A dependency's surface names the handlers of each of its types
(`types.<Type>.generatedHandlers`), judged on that package and its dependencies; a type it lists none for takes no UI
component and no `UiSource.rowProp`, unless your package mounts its overlay of the type with such a resource:

| Generated class | Holds |
| --- | --- |
| `<Type>Handler` | One row: the row whose id is set in its Inspector, with the scope ids the GS2 model needs (such as the group a row belongs to). It loads from these values alone, unless a GS2 key it reads cannot be derived from them, such as the trigger name of a schedule: such a handler waits until a script calls its `SetSdkKeys(...)` with that key, and the Unity project's `Assets/GS2Studio/AGENTS.md` lists these handlers and their keys. A single-entry type's handler has no row id to set: it holds the type's one row, whose id is the type name in lower case ([Keys and identity](#keys-and-identity)). |
| `<Type>ListHandler` | Every row GS2 returns for the scope set in its Inspector. For each row it instantiates `_itemPrefab`, a prefab with a `<Type>ListItemHandler` at its root and the item components below it, under `_contentParent`, and it adds and removes instances as rows come and go. When the type has both a master data and a user data model that can be listed, `_axis` picks one; it must be set, or the list loads nothing. Written only for a type that is not single entry and whose rows a GS2 master data or user data model lists. |
| `<Type>ListBy<Property>Handler` | The same, for the rows whose `ref` property `<Property>` names the row of the nearest handler of the referenced type above it (for example the gift boxes that hold one item, `GiftBoxListByItemHandler` below an `ItemHandler`). When the type has a scope, the scope is still set in its Inspector, and the handler above only narrows the rows of that scope. |

A list follows the handler above it only for a type without a scope. To list the rows of a scope, such as the rows of one
group, set the scope on a `<Type>ListHandler` in its Inspector; to switch scopes while the game runs, such as a tab per
group, call its `SetScope(...)` with the new scope.

A list shows the rows GS2 holds at run time (the deployed master data, or the player's user data), each with the values
of its asset-delivered properties.

To show the time left until a timestamp of a row, such as the end of a period, use a `UiItem.countdown` (or the one
the dependency lists in `types.<Type>.uiComponents`) instead of a hand-written timer: it counts on the session's GS2 clock,
which `DateTime.UtcNow` is not. When GS2 changes the row at that time without an action, give the countdown
`invalidateAtZero: true`, so the game needs no script to read the row again.

A dependency's own UI components are generated with it, so a dependency used as it is needs nothing in the DSL beyond
the dependency and what its surface asks for: the game places the dependency's Handler and its items. Which Handler,
which Inspector fields to set and which items to use are the package's own: read its usage notes,
`surfaces/<packageId>.md`, when it has them ([Usage notes](#usage-notes)).

Every list of a type is in the order of the type's sort setting (`sort` on a local type in
[Keys and identity](#keys-and-identity), or on an overlay in [Overlay types](#overlay-types)). Rows whose keys are
equal, and all rows of a type without a sort setting, are in ascending id order (code-unit order); only the elements of
an inline element list without a sort setting keep their order in the list. The setting belongs to the type, so every
list of the type shares it. An overlay without `sort` keeps the dependency's order; an overlay's `sort`
replaces it unless it is id ascending, which is the same as no `sort`. Rows have no authored order: to show them in an order you choose, give the
type a required order property (such as `displayOrder: PT.int32().assetDelivery().required()`) and sort by it.

In the options of `example-gift-sale`'s overlay (the whole file is in [Overlay types](#overlay-types)):

```ts
// Every generated list of gift boxes shows the cheapest box first.
sort: { key: "price", direction: "asc" },
```

At run time, setting `Comparer` on a list handler replaces the order, and `null` restores the generated one. A list sorts
each time it reloads its rows from GS2; when a sort key changes without a reload (a value of the player's data, for
example), call `Resort()`.

Handlers and the components below them follow action results on their own: they read the GS2 SDK cache, which the SDK
updates from each action's result, so no `Reload` or `Invalidate` call is needed after an action, nor after one that
failed. `Reload` / `ReloadAsync` rebuild a handler from that cache, after its runtime provider, session or binder
factory changes or to retry after `Failed`. `Invalidate()` on a `<Type>Handler` drops its row from the cache so GS2 is
asked again, and a list that holds the row is told it is gone: call it only when a time passes at which GS2 changes the
row without an action, such as an event's end or the daily reset.

The game signs in to GS2 with the ApplicationAccess client of the project's `Default` GS2-Deploy stack;
[LLM.md](LLM.md#8-the-games-gs2-client-credentials) says where to get it and where it goes in Unity.

#### When an action fails

A generated button's `OnFailed` receives a `Gs2Exception` and a retry. After `OnFailed`, every generated button also
sends the button, the same exception and the same retry to the static event `Gs2StudioActionFailures.Failed`
(`Generated/Runtime/Gs2StudioActionFailures.cs`). A button inside a prefab, such as a list item, cannot point
`OnFailed` at the scene, so a script in the scene receives its failures there: it subscribes in its `OnEnable` and
unsubscribes in its `OnDisable`. A failure handled in both places shows twice. Tell the failures apart by the
exception's `RecommendRetry`, not by its message or error code:

- `RecommendRetry` true (no connection, a time-out, a server error, `ConflictException`, `QuotaLimitExceededException`):
  the result is not known. Say that the operation did not finish and let the player try again. A generated button
  whose action writes through GS2 (it grants or spends, sends or accepts a friend request, runs a guild operation,
  saves a form, and so on) keeps the action and passes a retry that sends it again with the same duplication key, and
  pressing the button again does the same, so GS2 carries it out once and answers with the first result. Other
  generated buttons pass a null retry, so the player presses them again. A button forgets the action it keeps once the action
  succeeds or GS2 refuses it, when its handler moves to another row (told by every key that names the row, so another
  owned character of the same kind is another row), and when the button is destroyed, as when the
  scene changes. Opening the same row again, even with `SetKeys`, and hiding the button keep it; while the handler
  shows no row, the button sends nothing and keeps it. GS2 recognizes the key for an hour after the first attempt finished,
  so a retry after that may carry the action out a second time. A purchase through the platform store is keyed by
  its store transaction instead.
- `RecommendRetry` false (`BadRequestException`, `NotFoundException`, `UnauthorizedException`, `UserCancelException`):
  GS2 refused. The game goes back to its title, clears the SDK cache (`Gs2ClientHolder.Instance.Gs2.ClearCache()`),
  signs out (`Gs2GameSessionHolder.Instance.Logout()`) and signs in again. Allow a button only while its action can
  succeed (an `interactable`), so that the refusals the game expects do not happen. A refusal no condition can
  prevent, such as starting outside a period, is part of play instead: show it by its error code (a package's usage
  notes name the codes it expects) and stay on the screen. A generated button logs every GS2 answer as a Console
  warning, and only other exceptions as errors.
- `UpgradeRequiredException` (status 426) and `MaintenanceException`, a kind of it, are refusals too, but signing in
  again fails the same way while the build is outdated or GS2 is under maintenance. The game tells them apart by type
  before splitting by `RecommendRetry`, and shows the maintenance or sends the player to the update instead
  (`foundation-liveops-version`'s usage notes name the codes).

A failure of sign-in itself is not sent back to the title, which would sign in again and fail the same way.

A script that calls Binder methods or the GS2 SDK itself handles the same exceptions. It also sends a failure whose
`RecommendAutoRetry` is true again after a short wait before asking the player, and passes one `duplicationAvoider` to
every attempt of an operation when the method takes one.

The Unity project's `Assets/GS2Studio/AGENTS.md` ("When an action fails" and "Sign-in") says how to wire this.

## Code templates

`codeTemplates: [{ outputFileName, templateSource }]` on `definePackage(...)` adds file templates to the package. Code
generation renders templates whose output name ends in `.cs` with Nunjucks-style syntax (`{{ }}` output, `{% for %}`,
`{% if %}`, `{% set %}`); the context has `namespacePrefix`, `packageName`, and `domainTypes` (each with `name`,
`idTypeName` and `namespace`; overlays excluded). An output name that cannot be written as a file fails with
`unsafeCodeTemplateOutputFileName`. Load the template text with a `?raw` import:

```ts
codeTemplates: [{ outputFileName: "GiftShop.cs", templateSource: giftShopTemplate }],
```

```text
namespace {{ namespacePrefix }}.GiftShop
{
    public static class GiftShopTypes
    {
{%- for type in domainTypes %}
        public const string {{ type.name }} = "{{ type.namespace }}";
{%- endfor %}
    }
}
```

## Usage notes

`usageNotes` on `definePackage(...)` is Markdown that tells the authors of packages that depend on yours how to use it:
which rows of its types to author, which of its transforms to call, which of its Handlers and items the game places
and what to set on them, and what to check. Write it in a `USAGE.md` beside the entry and load it with a `?raw`
import:

```ts
import usageNotes from "./USAGE.md?raw";
```

```ts
usageNotes,
```

`example-gift-shop`'s `USAGE.md`:

```text
# example-gift-shop

Gift boxes that put items of `example-inventory` into the player's inventory.

## In the DSL

- Author each `GiftBox` row with the `Item` it holds and how many (`count`). Opening consumes its `cost`; leave `cost`
  out for a free box.

## In the game

- Place a `GiftBoxHandler` whose Inspector field `_id` is the gift box id, with `GiftBoxOpenButton` below it. Each press
  opens the box once and adds its items.
```

The package keeps it as `usage.md`, and it reaches a dependent's author as `surfaces/<packageId>.md`, which
`dsl surfaces` writes beside the package's surface, and as `usageNotes` in the surface. Notes that hold nothing but
whitespace fail with `blankUsageNotes`; leave `usageNotes` out instead. A package with usage notes needs GS2 Studio
2026.11.22 or later: its `package.json` says so in `engines.gs2studio`, and an older GS2 Studio refuses to load it.

Write what the surface does not say, short and concrete. The surface already gives names, property types, transform
parameters and what each UI item shows.

## Dependencies

A package can use what another package of the same project publishes: a package installed into the project, or a
package authored in the project (for example one you build with `dsl build`). The DSL build reads nothing from the
project, so it learns the dependency's names and ids from the dependency's surface file:

1. Put the dependency in the project: install it in GS2 Studio ("Add dependency" under a package's "Dependencies"), or
   build it into the project with `dsl build` first.
2. Run `dsl surfaces --dir <project> --out <dir>`; it writes `<dir>/<packageId>.json` for every package of the project,
   and `<dir>/<packageId>.md` for a package with usage notes: read them before you use the package. For a package you
   build yourself, the `dependency-surface.json` that `dsl build` writes beside its ledger has the same content.
3. Import the JSON and pass it to `dependencyPackage(surface)`.
4. Declare the dependency in `definePackage({ dependencies: { [dep.packageId]: spec } })`.

`example-gift-shop` depends on `example-inventory`, which is built into the same project, so its spec is `*`:

```ts
const inventory = dependencyPackage(inventorySurface);
const InventoryItem = inventory.type("Item");
```

```ts
dependencies: {
  [inventory.packageId]: "*",
},
domainTypes: [Item, GiftBox],
instances: [
  instance(Item, "elixir", {
    giftMessage: "A rare elixir, with our thanks.",
    displayName: { ja: "エリクサー", en: "Elixir" },
  }),
  instance(GiftBox, "starter", { item: "elixir", count: 3 }),
],
```

`spec` is written to the package's `dependencies` and says where the dependency comes from:

| `spec` | The dependency is |
| --- | --- |
| `*` | The package with that id authored in the same project. |
| `github:<owner>/<repo>` or `github:<owner>/<repo>@<range>` | A package installed from that GitHub repository. |
| `npm:<name>@<range>` | A package installed from npm under `<name>`. |
| `file:<path>` | A package installed from a local directory. |
| any other text (a version range) | The package with that id authored in the same project, in that range. A package from anywhere else needs one of the prefixes above. |

Declare an installed package with the spec of the source it was installed from, the same spec as the `dependencies` of
the project's package that installed it (`<project>/packages/<packageId>/package.json`; read it, do not edit it), range
included. A `file:` path is relative to the declaring package's directory, so recompute it from
`<project>/packages/<your packageId>/` when the two directories are not at the same depth:

- A package that came into the project as a dependency of another one, rather than being added itself, is declared in
  no `package.json` of `<project>/packages/`. Derive its spec from its entry in `<project>/project-lock.json`: for
  `"sourceKind": "github"`, `github:<owner>/<repo>` with that entry's `owner` and `repo`; for `"sourceKind": "npm"`,
  `npm:<packageName>@<range>` with its `packageName` and a range that admits its `version` (the `version` itself does).
  `dsl build` accepts any spec of the same repository or npm package, and when a spec names another source it prints
  the spec the packages that brought the dependency in declare.
- A GitHub spec names the repository only, also for a package in a subdirectory of it: `github:<owner>/<repo>/<dir>`
  is refused. The project's `project-lock.json` records the directory (`subdirectory` of the package's entry, beside
  `owner` and `repo`). Every package of the GS2 Studio package repository is `github:gs2io/gs2-studio-package`.
- Never give an installed package `*`: it names a package authored in the project. `dsl build` refuses a spec of an
  installed package that names another source than the one the project installed it from
  (`CLI_DSL_DEPENDENCY_SPEC_MISMATCH`), writes nothing, and prints the spec to declare instead. Correct it in the DSL
  and build again.

`dependencyPackage(surface)` returns:

| Member | Returns |
| --- | --- |
| `packageId` | The dependency's package id. |
| `type(typeName)` | A dependency type handle, for `PT.ref`, `instance`, `overlayInstance`, `mount`, `Source.direct`, `defineUiComponent`, `delegatedActions` and `inlineElementOf`. |
| `overlay(typeName)` | The options of `defineOverlayDomainType` for an overlay of that type. |
| `typeId(typeName)` | The type's declaring id. |
| `propertyId(typeName, propertyName)` | A published property id, usable as an instance value key or `UiSource.inheritedProp`. |
| `elementPropertyId(typeName, propertyPath, propertyName)` | The id of a property of a published inline element schema. |
| `inlineElements(typeName, listPropertyName, elements)` | Inline element values keyed by property ids, which a dependency type's row needs. |
| `delegatedActionTarget(typeName, methodName)` | The published target of a delegated action. |
| `transformId(name)` | A published action transform id, for `Arg.actionTransformRef` or `ActionProgram.transform`. |
| `transformCall(name, args)` | `{ transformPackageId, transformId, transformName, arguments }` of an `actionPropertyTransforms` entry, from arguments keyed by parameter name; `transformName` names the entry in build errors. |
| `transformProgram(name, args)` | The action program that calls the transform, from arguments keyed by parameter name. |
| `resourceId("<service>.<Model>")` | A published master data resource id, for external resource links and action transform outputs. |
| `namespace(service, name?)` | A namespace of the dependency for `overrideNamespace`. Give its name when the dependency has several of the service, or its `id` when it has no fixed name. |

The surface's names are type-checked when the JSON is imported with `resolveJsonModule`. A name the surface does not
publish throws while the DSL evaluates (`<packageId>'s dependency surface: no type named "X". Published: ...`), so the
build fails before validation. The same holds for the parameter names of `transformCall` and `transformProgram`; a
missing required parameter throws too, and the message lists the parameters.

Besides names and ids, the surface describes what a dependent needs to use them:

| Key | Describes |
| --- | --- |
| `types.<Type>.propertyDetails.<property>` | `type` (`int32`, `string`, `localizedString`, `enum<a\|b>`, `ref<Item>`, `inline<Item>`, `list<...>`, `consumeAction` and the other action kinds; `list<inlineElement>` for an inline element list, whose schema is under `inlineSchemas`; another package's type as `<packageId>:<Type>`), `requirement` (`always`, `never` or `conditional`), for a `conditional` one `condition` and `requiredWhenMet` as `.requiredWhen(condition, requiredWhenMet)` takes them (`condition` names properties of the same type; see [Conditions](#conditions) for its form), `bindingHint` (`none`, `masterData`, `userData` or `assetDelivery`) and `display` (label and description per locale; absent when the property has none). |
| `types.<Type>.delegatedActions.<Method>` | `targetResource`, `targetActionKey` and `parameters`: the parameters the generated method takes from its caller, which a button's `args` gives, by name with `type` (the GS2 catalog's spelling, such as `[]transaction::Config`) and `required`. The method fills every other parameter of the action itself: the namespace, the access token, the keys of the row, and those the delegated action's `parameterOverrides` set. Give `args` every `required: true` parameter; when none is, `args` may be `undefined`. A button binds only a parameter of a scalar type (a string, number or bool); one of another type, such as `config`, keeps its default unless the delegated action's `parameterOverrides` sets it ([Passing a row's values to a dependency's rate model](#passing-a-rows-values-to-a-dependencys-rate-model)). `Gs2Exchange:RateModel.Exchange` and `Gs2Showcase:DisplayItem.Buy` also take a required `storeProductId` string, which `parameters` does not list, when the action's `targetResource` or a resource under it has `Gs2Money2:VerifyReceiptByUserId` (a paid product) among its actions: written directly, in a static binding, produced by an action transform it uses, or given by the value of a row it reads (such as through `ActionProgram.domainProperty`) once a row holds one, counted only when the namespace's master data builds. Another resource of the package does not count, so an exchange beside a paid shop takes no `storeProductId`, and neither does a verification the target reaches only through another master data resource, such as a sales item whose acquire action exchanges at a rate model that verifies the receipt. `parameters` is absent when the action does not resolve (an action the catalog lacks, or a target resource that does not mount the type) or code generation blocks it, for the delegated actions of inline schemas (`inlineSchemas.<list>.delegatedActions`), and from older surfaces: then the surface does not say what the method takes. |
| `types.<Type>.singleEntry` | `true` when the type has one row (see [Keys and identity](#keys-and-identity)). |
| `types.<Type>.singleEntryRowId` | The id of that one row, for a single-entry type: the name of the type's first declaration in lower case, also when an overlay renames the type. It is the id of a row you author of the type and the `rowId` to pass to `UiSource.rowProp`. Absent for other types, and from older surfaces. |
| `types.<Type>.compositeKey` | The names of the composite key's members in ascending order of their property ids: join the members' values with `.` in this order to make a row id (see [Keys and identity](#keys-and-identity)). An overlay that renames a member lists it under its new name. Absent for a type without a composite key, and from older surfaces (write the surface again with `dsl surfaces`). |
| `types.<Type>.sort` | The order of the type's rows, `{ key, direction }` as an overlay's `sort` takes it (`key` is `null` for the id); absent when the rows are in ascending id order, and from older surfaces. |
| `types.<Type>.shippedRowIds` | The ids of the rows this package ships of the type, sorted; `[]` when it ships none. Each package lists only its own rows: the rows of a type are those of every surface entry with the same `canonicalPackageId` and `canonicalTypeId`, plus those every surface lists under `shippedRowsOfDependencyTypes."<canonicalPackageId>:<canonicalTypeId>"`. These rows are provided, so do not author them: a row you author with a listed id replaces the shipped row and all its values (change some values with `overlayInstance` instead). Rows with other ids are added beside them, except on a single-entry type, whose one row is the shipped one. A row an `overlayInstance` suppresses is still listed. When no surface lists a row and a build names the type in `No master data is registered for domain model "<Type>"`, the rows are yours to author. |
| `types.<Type>.uiComponents.<className>` | The UI items on the type, the package's own and those of the packages it overlays (`{}` for none), by the class name the item was declared with, not the generated class: key `OpenButton` on `GiftBox` is the generated class `GiftBoxOpenButton` (`<Type><className>`; see [Item options](#item-options)). Each gives `kind` (`label`, `buttonAction`, ...), `name` (the item's label in GS2 Studio's editor, which is not part of any class name), the declaring `packageId`, for a button the delegated action `method` it calls, for a `templateLabel` its `template` (one text, or one per locale keyed by tag; `{key}` names a source), for a `label`, `countdown` or `templateLabel` the `fallbackText` it shows while its value is unset (absent when it has none: then it shows empty text), for a `countdown` `invalidateAtZero: true` when it reads its row again once it reaches zero (absent when it does not), and the item's `description` when it has one. An inline schema lists its items under `inlineSchemas.<list>.uiComponents`. Code generation gives the items of an overlay, renamed or not, the same generated classes as the type's, so an item you add with a listed class name replaces the listed item (`dsl build` warns about it). Reuse a listed item instead of adding one that shows the same. |
| `types.<Type>.generatedHandlers` | The classes Unity code generation writes for the rows of the type, judged on the package and its dependencies: `<Type>Handler`, and for a type whose rows a GS2 model lists, `<Type>ListHandler`, `<Type>ListItemHandler` and one `<Type>ListBy<Ref>Handler` per reference it can list by (see [Rows in the game](#rows-in-the-game)). `<Type>` is the type's one generated name, which also starts the class of each of its UI items; an overlay keeps it unless it renames the type ([Item options](#item-options)). `[]` when it writes none: a UI component on the type, or a `UiSource.rowProp` of it, then fails `dsl build` unless your package mounts its overlay of the type with a resource of its own. The element Handlers of an inline schema are not listed. Absent when code generation refuses the type. |
| `types.<Type>.mountedBy` | `masterData` and `userData`: the GS2 models (`<service>.<Model>`) of this package's own resources mounted on the type, sorted. A type mounted only by a namespace, such as `CurrencyStore` (`money2.Namespace`), gets no Handler. Other packages that overlay the type list their resources in their own surfaces. |
| `shippedRowsOfDependencyTypes` | The ids of the rows this package ships of a dependency's type it does not declare (`instance(dep.type("<Type>"), ...)`), keyed `<canonicalPackageId>:<canonicalTypeId>` of the type, as its surface entries publish them. |
| `namespaces.<service>` | The package's own namespaces of the service: `id`, `name` (absent when it is not one fixed text) and `locked`, the settings a dependent package must not override, each with the reason (absent when there are none). Absent from older surfaces. |
| `usageNotes` | The package's usage notes ([Usage notes](#usage-notes)); absent when it has none. `dsl surfaces` also writes them as `<dir>/<packageId>.md`. |
| `actionTransformSignatures.<Name>` | `category` (`acquire`, `consume` or `verify`; see the table in [Action transforms](#action-transforms) for where its actions go) and `parameters`: an object keyed by parameter name, in declaration order, whose value is `{ type, required, description? }` (`description` only when the parameter gives one, one text, not per locale), such as `"count": { "type": "int32", "required": true }`. A `ref<T>` parameter takes a row id of `T`. |

A surface written by an older GS2 Studio has neither `propertyDetails` nor `actionTransformSignatures`, or no
`namespaces`; `transformCall` and `transformProgram`, or `namespace`, then fail to compile and throw. Write it again with `dsl surfaces`.

`example-gift-shop` reads `surfaces/example-inventory.json`, which `dsl build` wrote for `example-inventory`:

```json
{
  "schemaVersion": 1,
  "packageId": "example-inventory",
  "types": {
    "Item": {
      "id": "dt_20QRK0BTMW89TAWPHGNYFXNYJ5",
      "singleEntry": false,
      "shippedRowIds": [],
      "canonicalPackageId": "example-inventory",
      "canonicalTypeId": "dt_20QRK0BTMW89TAWPHGNYFXNYJ5",
      "generatedHandlers": [
        "ItemHandler",
        "ItemListHandler",
        "ItemListItemHandler"
      ],
      "mountedBy": {
        "masterData": [
          "inventory.SimpleItemModel"
        ],
        "userData": [
          "inventory.SimpleItem"
        ]
      },
      "uiComponents": {
        "CountValue": {
          "kind": "value",
          "name": "Item",
          "packageId": "example-inventory"
        },
        "OwnedInteractable": {
          "kind": "interactable",
          "name": "Item",
          "packageId": "example-inventory"
        },
        "StockLabel": {
          "kind": "templateLabel",
          "name": "Item",
          "packageId": "example-inventory",
          "template": "{id} x{count}"
        }
      },
      "properties": {
        "count": "prop_1DQWSQS8AC837BT0EWF1439PFW",
        "id": "prop_7ZZZZZZZZZZZZZZZZZZZZZZZZZ"
      },
      "propertyDetails": {
        "count": {
          "type": "int64",
          "requirement": "always",
          "bindingHint": "userData",
          "display": {
            "en": {
              "label": "Owned quantity",
              "description": "How many of the item the player owns."
            }
          }
        },
        "id": {
          "type": "string",
          "requirement": "always",
          "bindingHint": "none",
          "display": {
            "en": {
              "label": "ID",
              "description": "Identifies the item."
            }
          }
        }
      }
    }
  },
  "shippedRowsOfDependencyTypes": {},
  "actionTransforms": {
    "AcquireItem": "at_0XAMJJD9WX8S0TR71Z8KMQ8V80",
    "ConsumeItem": "at_1YA7MG1XJH88XT3P4Z6JF09ZVW"
  },
  "actionTransformSignatures": {
    "AcquireItem": {
      "category": "acquire",
      "parameters": {
        "itemName": {
          "type": "ref<Item>",
          "required": true
        },
        "count": {
          "type": "int32",
          "required": true
        }
      }
    },
    "ConsumeItem": {
      "category": "consume",
      "parameters": {
        "itemName": {
          "type": "ref<Item>",
          "required": true
        },
        "count": {
          "type": "int32",
          "required": true
        }
      }
    }
  },
  "masterDataResources": {
    "inventory.Namespace": "mdr_0NBQC9D3YBB2RANTKJWRS3FA1B",
    "inventory.SimpleInventoryModel": "mdr_17QR9NJ2WDBFWTS2WJKMDP2NXE",
    "inventory.SimpleItemModel": "mdr_05MMRB5P29AYP8MJCVYCTTDQSP"
  },
  "namespaces": {
    "inventory": [
      {
        "id": "mdr_0NBQC9D3YBB2RANTKJWRS3FA1B",
        "name": "Inventory"
      }
    ]
  }
}
```

### Overriding a dependency's namespace

`overrideNamespace(dep.namespace(service, name?), settings)` gives settings of a namespace a dependency declares values
of your own, such as where its log goes. List it in `definePackage({ masterDataOverrides: [...] })`:

```ts
masterDataOverrides: [
  overrideNamespace(inventory.namespace("inventory"), {
    logSetting: {
      loggingNamespaceId: Bind.static("grn:gs2:{region}:{ownerId}:log:game-log"),
    },
  }),
],
```

- `settings` has the shape of the namespace's `bindings`, and each value is `Bind.static(...)` or `Bind.null()`. Only the
  settings you give change: `{ receiveNotification: { sound: ... } }` leaves the rest of `receiveNotification` as the
  dependency declares it.
- Any setting can be overridden, whether the dependency leaves it unset or gives it a value, except the ones its package locks.
  The surface publishes those as `namespaces.<service>[].locked`, by path, each with the reason; a path covers everything below it.
- A setting the dependency reads from its master data (`Bind.domainProperty(...)`) is changed in the rows instead.
- The namespace's `name` and its transaction settings can never be overridden: the dependency's own resources and scripts
  rely on them.
- A setting GS2 uses only under a condition needs the condition met too: the inbox sends `receiveNotification.sound` only
  while `receiveNotification.enableTransferMobileNotification` is `true`, so override both when the dependency has it off.
- Give a setting in the unit the dependency declares it in. When it sets the members of an object, override them one by one:
  `Bind.static({ ... })` for the whole object is refused. When it sets the object with one `Bind.static({ ... })`, override the
  whole object the same way.
- One package gives a setting. When two packages of a project override the same setting of a namespace, remove it from one.
- An override that is refused stops the deploy of the package that declares the namespace, rather than deploying the
  namespace without it. `project check` reports it on the package that wrote it and says what to change.
- The generated Unity code is the same with and without overrides.

A value is saved in the package as plain text, like every other binding. Give a secret as `Bind.static(secret("<NAME>"))`
([Secrets](#secrets)), which saves its name only.

As the author of a package, lock the settings of a namespace that your package breaks without, and leave the rest open: a game
can then choose what you did not think of. Lock a script setting that calls a script of your own, a value a check of yours rests
on, and a notification your screens wait for. Give the reason, which the game's author reads instead of your code:

```ts
masterDataResources: [
  defineMasterDataResource({
    model: GS2.exchange.Namespace,
    bindings: {
      name: Bind.static("GiftShop"),
      ...Bind.nulls(
        "acquireAwaitScript",
        "exchangeScript",
        "incrementalExchangeScript",
        "logSetting"
      ),
      transactionSettingV2: transactionSettingV2(),
    },
    locked: {
      enableDirectExchange: {
        ja: "ギフトボックスの Open がクライアントから直接交換するため",
        en: "The Open method of a gift box exchanges directly from the client",
      },
    },
    children: [GiftBoxRateModel],
  }),
],
```

A setting you leave unset can be locked too, such as a script your package does not work with.

### A row of another package's type

A surface type `ref<<packageId>:<Type>>` (in `propertyDetails` or `actionTransformSignatures`) takes the id of a row of
a type that package `<packageId>` declares, which need not be the package whose surface you read. To give it a value:

1. Declare `<packageId>` as a dependency of yours if it is not one already: import its surface file, pass it to
   `dependencyPackage`, and add it to `dependencies` with its spec (one that came in as a dependency of another package
   takes the spec its `project-lock.json` entry gives, as above).
2. Author the row with `instance(other.type("<Type>"), id, values)`, with the values its `propertyDetails` ask for.
3. Give that row id as the `ref` value.

A dependency's usage notes give examples of such rows when it has them.

## The id ledger

`dsl build` reads `id-ledger.json` next to the entry (or `--ledger <path>`) and accepts it only in the canonical form it
writes: the four keys in the order `schemaVersion`, `retired`, `random`, `deterministicOverrides`; the entries of each
section sorted by token (plain code-unit order, as JavaScript `<` compares strings); two-space indentation; a final
newline. When you edit the ledger by hand, keep that order.

| Key | Holds |
| --- | --- |
| `schemaVersion` | `1`. |
| `random` | The generated ids of types (`type:<Type>`), properties (`property:<Type>.<name>`, inline element members as `property:<Type>.<list>.<name>`), rows and transforms (`transform:<Name>`). A row token is `row:["<owner packageId>","<type>","<rowId>"]`, where the owner is the package that declares the row's type (this package, or for a row of a dependency's type or of an overlay, the dependency that declares it), and `<type>` is `type:<Type>` for a local type of this package and the dependency's type id (`dt_...`) for a row of a dependency's type or of an overlay. |
| `deterministicOverrides` | Ids of resources (`master/...`, `user/...`) and UI components (`ui:<Type>...`) that must differ from the id the build computes. |
| `retired` | Tokens and ids that are no longer used. Their ids are never reused. |

```json
{
  "schemaVersion": 1,
  "retired": {},
  "random": {
    "property:GameSettings.partySize": "prop_313X7A82EK88YSQD919ZR2NY09",
    "property:Hero.attack": "prop_2CEQ99WCPR8JXAJMPXERZBM0BD",
    "property:Hero.availableUntil": "prop_1BV2NRZMKM8G0V2BMDP6HJ9AXM",
    "property:Hero.element": "prop_0S7PEWZ0178STR3EYTNK26J2DE",
    "property:Hero.limited": "prop_3X365H6WXW81WBM9JNKNJJ95VX",
    "property:Hero.maxAttack": "prop_1ATSDZEET0931AY03K47EE4SF0",
    "property:Hero.rarity": "prop_27EBWY3RZY9B1VZTVFSWWD41TZ",
    "property:Hero.tags": "prop_712W5RPXF88DA9TE35XJ35A090",
    "property:HeroLevel.attack": "prop_1KC9NWP10D95886B2TH0DXRNKQ",
    "property:HeroLevel.hero": "prop_3YBGJG7A248Y3AQTNNEDB1Z9X0",
    "property:HeroLevel.level": "prop_7VHB2B8DFQ91NBE63ZP8R0V9DQ",
    "property:Rarity.weight": "prop_1ZWY59T8GR83QAB39275FZZ6F4",
    "row:[\"example-heroes\",\"type:GameSettings\",\"gamesettings\"]": "row_6WGFWAG4VT98PBJBMQZQ67CGZX",
    "row:[\"example-heroes\",\"type:Hero\",\"blaze\"]": "row_3H7BS43ZEV9PGSJ2ZYFB2HZNSB",
    "row:[\"example-heroes\",\"type:HeroLevel\",\"blaze.1\"]": "row_5ZNE6H5NAV8BNVWDA03T2F7WYV",
    "row:[\"example-heroes\",\"type:HeroLevel\",\"blaze.2\"]": "row_1M01AAKYS18AMTNFE51DS2JJ07",
    "row:[\"example-heroes\",\"type:Rarity\",\"common\"]": "row_4Q43KEBZTB99XSFTRN7TXE2VA5",
    "row:[\"example-heroes\",\"type:Rarity\",\"rare\"]": "row_6BFMRCTQWS9A7T9Z287H56BN01",
    "type:GameSettings": "dt_4ZNDYYBD8196QA3KDFWTBW84N3",
    "type:Hero": "dt_1X565NJJ4W9KJT458RJNNYHGPH",
    "type:HeroLevel": "dt_3HXWZCPKXE82VSWCNN7AHDPQGY",
    "type:Rarity": "dt_0SZKPHZ86K8KT8W6EXXGRT6X60"
  },
  "deterministicOverrides": {}
}
```

Rules:

- The first build runs with `--write-ledger`; it creates the ledger. Later builds that add types, properties, rows or
  transforms need `--write-ledger` again, which only adds missing `random` tokens and never changes existing values.
  That includes the first `defineUiComponent`, delegated action, `UiCond.rowElement` or `UiSource.rowProp` on a
  dependency's type you declare no overlay of: the package hosts it on a local overlay, whose token is `type:<Type>`.
- Never change an existing id: other packages and projects refer to it.
- Renaming a type, property, row or transform changes its token, and the build fails, also with `--write-ledger`. When
  the old token and the new one are the only pair of their kind and owner (the same type for a property or row), or a
  property or row keeps its name under a renamed type, it reports them together: `random token <old> is not current and
  <new> is missing, which looks like a rename: ... move its id "<id>" from "<old>" to "<new>"`. Otherwise, as for two
  properties of one type renamed at once, it reports `random token <old> is not current; ...` and `random token <new> is
  missing from the ledger` apart. To keep the identity, move the old token's id to the new token in `random` and keep the
  entries sorted: the new token goes where it sorts, not where the old one was, or the build fails with
  `CLI_DSL_LEDGER_INVALID ... ledger JSON is not canonical`. Move every id the build lists before building again: once
  `type:<old>` is moved, its properties and rows no longer pair. A pair that is really a removal and an unrelated addition, such as deleting one row and adding
  another, is reported the same way; as the line's last sentence says, move the old token and its id to `retired`
  instead, then build with `--write-ledger`, which records a new id for the new token. While the old token is still in
  `random`, `--write-ledger` fails with the same "not current" problem and writes nothing; it would record a new id for the new
  token only after the old one is moved to `retired`, which ends the old identity. Renaming a type renames the tokens
  of its properties and rows too (`type:Item` and `property:Item.count` become `type:Article` and
  `property:Article.count`); move each of them.
- A row token contains the row id, so changing a composite-key row id looks like a rename. Check the new id against
  the composite key rule (see [Keys and identity](#keys-and-identity)) before you move its token.
- Deleting one: move its token and id from `random` to `retired`.
- A development-only element (`developmentOnly`, [Build profiles](#build-profiles)) keeps its entry in `random`
  when the release build leaves it out: never move it to `retired` for a release.
- Bringing back a deleted one under the same token, as the same thing (a row other packages, projects or players' data
  still refer to): move its token and id from `retired` back to `random`, keeping the id and removing the entry from
  `retired` (an id in both sections fails the build). The build does not offer this: for a token it finds only in
  `retired`, it asks to record a new id, which makes a new thing with a new identity.
- Resource and UI component ids are computed by the build, and the build reports nothing when they change. Renaming a
  type changes the ids of its UI component, of each item of that component, and of each user data resource mounted on
  the type (other packages may refer to that resource, for example as a delegated action target). Master data resource
  ids do not depend on type names. To keep an old id, add its new token with the old id to `deterministicOverrides`
  (sorted by token):

  | Id | Token | Old id is |
  | --- | --- | --- |
  | UI component | `ui:<Type>:definition` | the file name under the project's `packages/<packageId>/ui-components/` |
  | UI component item | `ui:<Type>:item:<ClassName>` | the item's `id` in that file |
  | User data resource | `user/<service>:<Model>:<Type>:<static name>#<n>` | the directory name under `packages/<packageId>/user-data/` |

  In the user data token, `<static name>` is the value of a `Bind.static` binding of the `name` field (empty when there
  is none), `<n>` counts earlier resources with the same token (usually `0`), and a child resource's token starts with
  its parent's token instead of `user`. For example, renaming `Item` to `Article` in `example-inventory`, with its user
  data resource mounted on the type, needs `ui:Article:definition`, `ui:Article:item:StockLabel`,
  `ui:Article:item:CountValue`, `ui:Article:item:OwnedInteractable` and `user/inventory:SimpleItem:Article:#0`.
- Renaming a UI item changes its token (`ui:<Type>:item:<ClassName>`) and so its id, and its generated Unity script is
  renamed too. To keep the scenes and prefabs that use the script wired, add the new token with the item's old id to
  `deterministicOverrides`: updating the Unity project (`codegen unity`, or the editor's update) then gives the renamed
  script the GUID of the old one, once the project has been updated by a GS2 Studio that records UI item ids. Without
  the override, the old script is removed and the update names the scenes and prefabs that still use it.
- Renaming a property changes no UI item: an item's token is its class name, not the property it shows, so `HpLabel`
  keeps its id (and its script) after `hp` becomes `health`. Rename the item as well
  only when asked, with the override above.

## Building with dsl build

```sh
"<GS2 Studio>" dsl surfaces --dir <project> --out <dir>
"<GS2 Studio>" dsl build --dir <project> --entry <dsl/index.ts> [--ledger <path>] [--write-ledger] [--profile development|release] [--catalogs <dir>]
```

`dsl build` evaluates the entry, checks the package, and on success saves it into the project as the package whose id
`definePackage({ id })` declares, beside the project's other packages: when the project already has a local package with
that id it replaces it (`replaced <id> in <project>`), and otherwise adds it (`added <id> in <project>`). It changes no
other package but an empty local package beside it (such as a `local-project` left from before the DSL): it takes out
of that one's dependencies each package the built package depends on as well (an `[info]` line names them; the project
keeps them through the built package), and refuses the build while that empty package still shares a read-only
dependency through a package only it declares. Deploy and code generation cover every package of the project, and a dependency several
packages declare is in the project once. The build writes the ledger (when it changes), then the project, then
`dependency-surface.json` beside the ledger. When a check fails it writes nothing.

| Failure | Cause | Fix |
| --- | --- | --- |
| `CLI_DSL_LOAD_FAILED` | An import is refused, the syntax cannot be stripped, a type was imported as a value, a `dependencyPackage` lookup or another DSL call threw. The message names the file and position. | Fix the import or the call it names. |
| `CLI_DSL_EXPORT_INVALID` | The entry does not export exactly one `definePackage({...})` or `.build()` result. | Export one package definition or built package. |
| `CLI_DSL_PACKAGE_INVALID` | The DSL validators refused the package; each problem is printed as JSON, for example `{"kind":"duplicatePropertyName","typeName":"Item","propertyName":"count"}`, except `restoreFailure`, which is printed as its plain message, and `luaScriptSyntax`, a sentence that names the script, the line and the reason. | Fix the declaration the `kind` names (see [Validation error kinds](#validation-error-kinds)). |
| `CLI_DSL_PACKAGE_ID_TAKEN` | The package id is a dependency installed in the project. | Use another id. |
| `CLI_DSL_DEPENDENCY_NOT_INSTALLED` | A declared dependency is not in the project. | For a package authored in the project, build it with `dsl build` first; for another package, add it in GS2 Studio. |
| `CLI_DSL_DEPENDENCY_SPEC_MISMATCH` | The spec of an installed package names another source than the one the project installed it from, such as `*`. | Declare it with the spec the message prints. |
| `CLI_DSL_REDUNDANT_EMPTY_PACKAGE` | An empty local package in the project (such as a leftover `local-project`) declares a package that brings in read-only dependencies the package being built uses too, which would make save-destination selection ambiguous in the editor. The build already takes out of it the packages the built package depends on itself. | Add the dependency entries the message prints to `dependencies` in `definePackage(...)` and build again: the build then takes them out of the empty package. A new package can instead take the empty one over by its `id`. |
| `CLI_DSL_LEDGER_MISSING` | No ledger, and no `--write-ledger`. | Run with `--write-ledger` the first time. |
| `CLI_DSL_LEDGER_MISMATCH` | Missing tokens (listed with candidate ids), tokens that are no longer current, likely renames (a token not current paired with a missing one), or a retired token that reappeared. | A rename (the line says `looks like a rename`, or you renamed it): move the old token's id to the new token, as [The id ledger](#the-id-ledger) says. A removal: move the token and its id to `retired`. Then, only for tokens of things you added, rerun with `--write-ledger`. A reappeared token: add the override the message shows. |
| `CLI_DSL_LEDGER_INVALID` | The ledger is not canonical JSON of the shape above. | Repair the file as the message says. |
| `CLI_DSL_LEDGER_UNREADABLE` | The ledger file exists but cannot be read. | Fix the file's permissions or path. |
| `CLI_DSL_WRITE_FAILED` | Writing the ledger or the dependency surface failed. | Fix the cause the message names and rerun. |
| `CLI_DSL_VALIDATION_FAILED` | The checks the editor applies before it opens or installs a package: unbound `masterData` / `userData` properties, rows that fail validation, composite-key ids, UI components and `UiSource.rowProp` on types that get no Handler, and others, listed one by one. | Fix each finding. |
| `CLI_DSL_PROFILE_INVALID` | `--profile` is neither `development` nor `release`. | Pass one of them. |
| `CLI_DSL_PROFILE_MISMATCH` | The release build of a DSL that reads its build profile cannot share the development build's ledger. | Fix each problem as [Build profiles](#build-profiles) says. |
| `CLI_BUILD_PROFILE_RECORD_INVALID`, `CLI_BUILD_PROFILE_RECORD_NEWER` | The project's `build-profile.json` is not the file GS2 Studio writes, or a newer GS2 Studio wrote it. | Delete an invalid one and build each DSL of the project again; update GS2 Studio for a newer one. |
| `CLI_BUILD_PROFILE_RECORD_UNREADABLE`, `CLI_PACKAGE_DIGEST_UNREADABLE` | `build-profile.json`, or a package directory it records, could not be read. | Fix the cause the message names and rerun. |

After it saves the package, `dsl build` prints on stderr the errors and warnings `project check` reports for the
project, as `[error] ...` and `[warning] ...` lines (`--json`: `diagnostics`). The build still exits with 0, because the
package is saved; fix each line and build again. Its last line on stdout counts them, such as `project check (without
Unity code generation): 0 error(s), 2 warning(s)`, and is `project check (without Unity code generation): no errors or
warnings` when there is none (`--json`: `diagnostics` is `[]`):

| Line | Fix |
| --- | --- |
| `[warning] <dependency> / <Type>::id: ... No master data is registered for domain model "<Type>", so <resource> resource cannot be expanded.` | The dependency's GS2 resource needs rows of `<Type>` from the project. Add them with `instance(dep.type("<Type>"), id, values)`, with a value for each property `types.<Type>.propertyDetails` of the surface lists as `requirement: "always"`, except `id` (the row id), `userData` properties and action lists, and for each `conditional` one with `requiredWhenMet: true` unless the row's values rule out its `condition`. The line's remedy names that call and that surface key with the type's name; it keeps `<Type>` when the warning names an inline schema or an unresolved type rather than a type `dep.type()` takes. An inline schema's rows are elements of the host type's list property (`dep.inlineElements(...)`). |
| `... is a dependency whose own definitions the DSL cannot change, so the findings in them are fixed through the dependency that brings it in: ...` | A defect in the dependency's own definitions, said once for the package; a finding about rows, which the DSL adds or overrides, is not among them. Remove the dependency the message names from the DSL when the package does not need it; the update or removal the message leaves to the project's owner is made in GS2 Studio. |
| `[error] <package>: GS2-Script would not load the script "<namespace>/<name>" ...: line <n>, column <n>: ...` | A script of a package that GS2-Script would not load ([GS2-Script (Lua)](#gs2-script-lua)). Fix the Lua where the package writes it; for a dependency's script, tell the user. |
| `[error] ... the required arguments (...) of action transform "..." have no value for row "..."` | A transform argument reads a property the row has no value for. Give every row the value, also the dependency's rows (`overlayInstance`). |
| A line about another package that this DSL does not change | Leave it; tell the user about it instead of building again. |
| Any other line | Fix the DSL as the message says. Messages written for the editor name the editor's steps. |

These lines do not include what Unity code generation alone refuses: run `"<GS2 Studio>" project check --dir
<project>`, which checks Unity code generation too, and fix what it reports.

## Build profiles

A DSL builds a development build and a release build of its package from one source. Both are built on every
`dsl build`; the project receives the one `--profile` names (`development` when it is left out).

| Function | Development build | Release build |
| --- | --- | --- |
| `developmentOnly<T>(items: readonly T[]): readonly T[]` | `items` | `[]` |
| `byProfile<T>({ development: T, release: T }): T` | `development` | `release` |

`developmentOnly` goes into any list of `definePackage({ ... })`: `domainTypes`, `instances`, `overlayInstances`,
`masterDataResources`, `masterDataOverrides`, `userDataResources`, `actionTransforms`, `delegatedActions`, `uiComponents`,
`codeTemplates`, usually spread beside the elements of both builds (`[...rows, ...developmentOnly([debugRow])]`), and into a list value of
a row, such as the elements of an inline element list. `byProfile` goes
wherever a value does: a row value, an overlay's `overrides` or `suppressed`, a binding. Call them while the module
evaluates or while its package compiles (in a function `actionPropertyTransforms` takes); a DSL that calls neither builds
one package, as before.

Both builds share the id ledger. It records the elements of the development build; the release build is compiled with
it and needs no entry of its own. So the two builds alternate without a change to the ledger, a development-only element
is never `retired` for a release, `--write-ledger` under either profile records what the development build lacks, and a
ledger token neither build produces is still reported as not current.

`dsl build` refuses a DSL whose builds cannot share the ledger (`CLI_DSL_PROFILE_MISMATCH`, listing each problem):

| Problem | Fix |
| --- | --- |
| `the release profile builds <token>, which the development profile does not build` | The release build may leave elements out and change values, not add, rename or re-id an element: build the same element in both. A resource in a list of its parent takes its place in that list into its token: list the development-only ones after the others. |
| `<token> has the id <a> in the development build and <b> in the release build` | A resource's id follows the order the resources of its GS2 model are declared in. Declare development-only resources after the others of the same model, in `masterDataResources`, `userDataResources` and each resource's children. Moving one gives the resources of its model declared after its old place new ids: the deploy templates keep their content (only the order of some lists changes) and the generated code's internal names change, so build both profiles and generate the code again. |
| `the development profile builds more resources <token>#<n> than the release profile` | Resources with one GS2 model, mount and static name are numbered in order, so which one the release build leaves out cannot be told. Give the development-only one a mount or a static name of its own. |
| `the development and the release profile declare different dependencies` | Declare the same `dependencies` in both builds. |
| `the development profile builds the package "<a>" and the release profile "<b>"` | Give `definePackage(...)` one `id` in both builds. |

A release element that uses a development-only one, such as a row of a development-only type, fails the development
build too, with a message that names the release profile. So does a release build that fails the checks of
[Building with dsl build](#building-with-dsl-build), such as a `masterData` property whose only binding resource is
development-only (`Under the release profile: ...`).

`dsl build` records in `build-profile.json`, beside the project's `project.json`, each package it saved: the profile it
was built with, what its release build leaves out or changes when the DSL reads the profile (named by ledger token, an
overlay row by `overlayInstance of <package>'s row <id>`), and a digest of the package directory it saved. GS2 Studio
writes it; commit it with the project. The release checks (`project check --release` and the `--release` of
`deploy generate`, `deploy up`, `deploy sync` and `sync`) take a package of the project, or a `file:` dependency, for its
release build only on that evidence:

- A package it records as a development build that differs from its release build is refused.
- A package whose files are no longer the ones its recorded build saved is refused (line endings do not count), and so is
  one a record without digests names (GS2 Studio 2026.12.28 wrote none): build it again. Saving the project with another
  GS2 Studio release can rewrite a package's files (the GS2 Studio its `package.json` asks for, for one): build its DSL
  again then.
- A package nothing records is refused when the project's `deploy-environments.json` has a release environment, and
  warned about otherwise, unless that file lists it in `"packagesWithoutDsl": ["<package id>"]` as one no DSL builds
  (made in the editor, or a `file:` dependency taken as it is).
- A `file:` dependency read from `<other project>/packages/<id>` is judged by `<other project>/build-profile.json`, which
  is read only when an `--allow-external` directory holds that project.

A build the command makes itself (`sync --release` with `--dsl`, also under `--dry-run`) is its own evidence. A file a
newer GS2 Studio wrote is refused (`CLI_BUILD_PROFILE_RECORD_NEWER`): update GS2 Studio.

What the project holds follows the build: its packages, deploy templates, the `dependency-surface.json` beside the
ledger and the generated
Unity code. The generated code has no conditional compilation of its own; a release build generates no class for a
development-only type, and the next development build generates the same files with the same GUIDs. Game code that uses a
development-only class goes behind a scripting define symbol, set in the Unity project's Player Settings (which the
Editor compiles with too) while the project holds the release build's code. Build every DSL of a
project with the same profile, as a DSL reads its dependencies' surfaces as their last builds wrote them.

## Secrets

`secret(name: string): string` stands for a value kept outside the project, such as a sign-in provider's private key. The
project's files, the deploy template and the generated code hold the text `{{secret:<name>}}` or the name; the value goes to
GS2 beside the template when the package is deployed.

- `name` is capital letters, digits and `_`, starting with a letter, at most 128 characters. Any other name throws while the
  DSL is evaluated.
- It goes wherever a string value of a GS2 resource does: a row value of a `.masterData()` property, an overlay's
  `overrides`, `Bind.static(secret("<NAME>"))`. It must be the whole value: `project check` reports, and deploy refuses, one
  inside a longer text.
- The template declares each secret under `Parameters` and refers to it with `!Parameter <NAME>`. One name is one value
  within a stack, and a deploy of several stacks gives the same value to each stack that uses the name.
- The value is not checked before the deploy; GS2 refuses one it cannot use. The release checks take a `secret(...)` for a
  setting that no longer holds its placeholder, and warn about a credential written as its value: a sign-in's
  `clientSecret` and `applePrivateKeyPem`, the App Store's `privateKeyPem` and `sharedSecretKey`, and GS2-Log's
  `gcpCredentialJson` and `awsSecretAccessKey`.

`deploy up`, `deploy sync` and `sync` take each value from one of:

| Source | Holds |
| --- | --- |
| `GS2_SECRET_<NAME>` in the environment | The value of the secret `<NAME>`. |
| `--secrets-file <path>`, or the path in `GS2_SECRETS_FILE` | A JSON object `{ "<NAME>": "<value>" }`, in a regular file only its owner can read (mode 600). Line breaks are written `\n`. Names no template uses are ignored. |

No option takes a value itself, as other programs can read a command line. A secret given in both places is refused
(`CLI_SECRET_SOURCE_AMBIGUOUS`), and so is an empty value (`CLI_SECRET_EMPTY`).

A secret given nowhere keeps the value GS2 holds from the stack's last successful deploy. When GS2 holds none, nothing is
sent (`CLI_SECRET_REQUIRED`, naming each stack and secret); `deploy sync --dry-run` lists them without sending. A new value
counts as a change, so `deploy sync` sends the stack for it alone. With `--sandbox` every secret is `dummy`, whatever is given.

In GS2 Studio, the review before a deploy lists the secrets of the packages it sends, says for each whether a value is
needed or the previous one is used, and takes a value typed or loaded from a file. It is held while the review is open and
is not saved.

## Validation error kinds

`CLI_DSL_PACKAGE_INVALID` prints each problem as a JSON object; its `kind` is one of these. The other fields name the
type, property, resource or component involved. A `restoreFailure` is printed as its plain message, and a property name
that resolves to nothing (`unresolvedPropertySlot`, `uiComponentUnknownProperty`) as
`<where>: "<name>" is not a property of "<Type>" (properties: ...)`. `duplicateActionPropertyTransformTarget` is printed
as a sentence that names the transforms and says how to combine them, `invalidActionCalls` as one that says what to write instead, and `luaScriptSyntax` as a sentence that names the
script, the line and the reason, followed by the line.

| Kind | Cause |
| --- | --- |
| `restoreFailure` | The built package cannot be read back as package files; `message` says why. Often the cause of the problems listed after it. |
| `schemaValidation` | A value failed a shape check; `path` and `message` locate it (for example `package.display`). |
| `selfDependencyNotAllowed` | `dependencies` names the package itself. |
| `reservedPropertyName` | A property named `id`. |
| `duplicateDomainTypeName`, `duplicatePropertyName` | Two types, or two properties of one type, share a name. |
| `duplicateOverlaySource` | Two overlays of the same source type. |
| `duplicateActionPropertyTransformTarget` | An overlay attaches two transforms to one property (`targetProperty`, `transformNames`), whatever their `mode`. Write them as the `calls` of one entry ([Several calls on one property](#several-calls-on-one-property)). |
| `invalidActionCalls` | An entry's `calls` that cannot be written as one transform (`reason`): `targetProperty` holds no actions, the entry has `when`, `name` or a transform where no call reads it, a dependency's transform is called by id instead of `dep.transformCall(...)`, a call's arguments are not its transform's, an argument's source is neither a property nor static, an inherited property is of a type `calls` cannot read, or the dependency's surface does not tell its type. |
| `domainTypeDefinitionNotRegistered` | A definition used without being listed in `domainTypes`; `context` says where it was used. |
| `invalidRefTarget` | `PT.ref(...)` names a type the package does not include. |
| `invalidInstanceType` | A row of a type the package does not declare. |
| `invalidInstanceDomainTypeKind` | An `overlayInstance` of a local type. |
| `instanceIdTooLong` | A row id longer than `maximumLength` (128), the longest name GS2 accepts. |
| `invalidSingleEntryName`, `singleEntryInstanceIdMismatch` | A single-entry type name that gives no valid row id, or a row or overlay row of a single-entry type, yours or a dependency's, whose id is not `expectedId`. |
| `invalidCompositeKey` | A composite key member that is missing, `id`, repeated, of an unsupported type or hint, or combined with `singleEntry` (`reason`). |
| `invalidSortKey` | A sort key that is unknown, not comparable, or not required (`reason`). |
| `invalidInlineBindingHint` | A binding hint an inline property does not accept. |
| `invalidLocalizedStringBindingHint` | A `PT.localizedString` property without `.assetDelivery()`. |
| `invalidDelegatedActionResourceRef` | A delegated action targeting a resource that is not the package's. |
| `unresolvedPropertySlot`, `inlineValueKeyNotPublished` | A property name that resolves to nothing, for example one left behind by a rename; an inline value key of a type this package does not declare, which must be a property id (use `dep.inlineElements(...)`). The build lists each place once and skips the read-back (`restoreFailure`) of that build, which would repeat them. |
| `invalidMountPath`, `invalidMountPathFormat` | A resource mounted on an unknown type, or on a name that is not PascalCase. |
| `invalidParentRef`, `cyclicParentRef`, `duplicateArrayElementIndex` | A broken resource tree. |
| `arrayElementLocationMismatch`, `arrayElementParentPropertyUnresolved`, `invalidArrayPropertyName` | An `arrayChildren` entry whose model is not the array field's element model, whose field holds no model, or whose field name is invalid. |
| `invalidMountedMasterResource` | A user data resource linked to a master data resource that is not in the package. |
| `invalidElementSource` | A `rowScope` (`fkFanout`) whose child type or property is unknown. |
| `invalidResourceLinkRef`, `invalidExternalResourceLinkSource` | A `resourceLink` target that is not in the package, or an external link to a package the package does not declare as a dependency. |
| `unresolvedResourceRef` | A resource reference to a resource never included in the package; `context` says where. |
| `resourceDefinitionAttachedTwice` | One `defineMasterDataResource` / `defineUserDataResource` definition included in two places of the resource trees (`resourceKind`, `model`). |
| `unresolvedParentBinding` | `Source.parent(...)` with no ancestor resource. |
| `invalidBindingValue` | A malformed or unaccepted binding; `context` says which. |
| `invalidMasterDataOverride` | An `overrideNamespace(...)` of a package that is not in `dependencies`, a second one of the same namespace, one without settings, or one with a value that is not fixed or a setting that cannot be overridden. Printed as a sentence that says what to do. |
| `invalidLockedSetting` | A `locked` entry on a resource that is no namespace, or that names no setting of it or one that can never be overridden, or gives no reason. Printed as a sentence that says what to do. |
| `invalidModelRef` | `model` given something that is not a catalog model. |
| `unsupportedTransformParameterType`, `invalidResourceRef`, `resourceRefNotImported` | A transform parameter type a transform cannot take, or an output resource that is not the package's. |
| `uiComponentTargetTypeUnknown`, `uiComponentTargetTypeInvalidFormat` | A UI component target that is not a type of the package, or not PascalCase. |
| `duplicateUiComponentDefinition`, `duplicateUiComponentClassName`, `invalidUiComponentClassName` | Two components for one target; a class name used twice on a type; a class name that is empty, too long or not PascalCase. |
| `uiComponentUnknownProperty`, `uiComponentUnknownDelegatedAction` | An item names a property or method the target does not have. |
| `uiComponentButtonActionParameterInvalidFormat` | A `buttonAction` argument name that is not a valid parameter name. |
| `uiComponentTableBandSourceTypeUnknown`, `uiComponentTableBandTableUnknown`, `uiComponentTableBandSourceNotSingleEntry` | A band source on an unknown type or property, or on a type that is not single entry. |
| `uiComponentRowElementSourceTypeUnknown`, `uiComponentRowElementListUnknown`, `uiComponentRowElementListNotBoolList` | A `UiCond.rowElement` on an unknown type or list, or on a list that is not a `bool` list. |
| `uiComponentForeignRowSourceTypeUnknown`, `uiComponentForeignRowPropertyUnknown`, `uiComponentForeignRowIdInvalid`, `uiComponentForeignRowSingleEntryIdMismatch` | A `UiSource.rowProp` on an unknown type or property, with a row id that is not letters, digits, `_`, `.` and `-`, or, on a single-entry type, with another row id than `expectedId`. |
| `uiComponentConditionTooDeep` | A UI condition nested deeper than `maxDepth`. |
| `uiComponentTemplateLabelKeyMismatch` | A `templateLabel` placeholder without a source, a source without a placeholder, or a key given twice (`direction`). |
| `uiComponentTemplateLabelLocaleInvalid` | A template per locale with no locale, a tag that is no BCP 47 locale, one locale twice, or empty text (`issue.kind`). |
| `uiComponentTemplateLabelLocalePlaceholderMissing` | `locale`'s template leaves out `{key}`, which another locale's template uses. |
| `unsafeCodeTemplateOutputFileName` | A code template output name that cannot be written as a file. |
| `blankUsageNotes` | `usageNotes` that is not text or holds nothing but whitespace. |
| `luaScriptSyntax` | The static `script` of a `GS2.script.Script` (`scriptName`, `resourceId`) that GS2-Script would not load: `line`, `column`, `message` and the line's text (`lineText`), counted in the script as deployed ([GS2-Script (Lua)](#gs2-script-lua)). |

## Exported types

`gs2-studio-dsl` exports these types for annotations:

| Type | Is |
| --- | --- |
| `BuiltPackage` | The result of `build()`. |
| `PackageDefinition`, `PackageSpec` | What `definePackage(...)` takes and returns. |
| `LocalizedDisplay` | Label, description and unit per locale. |
| `LocalizedStringValue` | The value of a `PT.localizedString()` property in a row: text per locale. |
| `LocalDomainTypeDef`, `OverlayDomainTypeDef`, `DomainTypeDef` | What `defineDomainType` and `defineOverlayDomainType` return. |
| `InlineElementDef`, `InlineElementReference` | What `defineInlineElement` and `inlineElementOf` return. |
| `MasterDataResourceDef`, `UserDataResourceDef` | What `defineMasterDataResource` and `defineUserDataResource` return. |
| `MasterDataOverrideDef`, `DependencyNamespaceRef` | What `overrideNamespace` returns, and the namespace `dependencyPackage(surface).namespace(...)` gives it. |
| `ActionTransformDef`, `ActionTransformSpec` | What `defineActionTransform` takes and returns. |
| `ActionCallDef<N>`, `ActionCallConditionDef<N>` | An entry of `calls` and an entry of its `when` ([Several calls on one property](#several-calls-on-one-property)); `N` is the property names they may read. |
| `ActionTransformOutputSpec`, `ActionTransformDirectOutputSpec`, `ActionTransformDelegationOutputSpec`, `ActionTransformConditionSpec`, `DelegationArgSpec` | An entry of a transform's `outputs`, each of its two kinds, an entry of an output's `conditions`, and a value of a delegation output's `arguments`. Annotate outputs built outside `defineActionTransform`, such as with `flatMap`, with them: there an object literal's `kind` widens to `string`, which `outputs` refuses. |
| `DelegatedActionDef`, `UiComponentDef` | Delegated action and UI component definitions. |
| `AuthoredInstanceSpec`, `OverlayInstanceSpec`, `InstanceValues` | Instance definitions and value records. |
| `DependencySurface`, `DependencyDomainTypeRef`, `TransformCall` | Dependency surface types and handles. |
| `StaticBindingDirective`, `ScriptSettingOptions` | Binding helper types. |
| `LuaValue`, `LuaScriptOptions` | What `luaLiteral` and `luaScript` take ([Lua helpers](#lua-helpers)). |
| `UiItemSpec<N>`, `UiConditionSpec<N>`, `UiValueSourceSpec<N>`, `UiPropertySourceSpec<N>` | What `UiItem.*`, `UiCond.*`, `UiSource.prop` and `UiSource.lit` return; `N` is the property names a source may read. Annotate a helper or variable with them ([Property names are type-checked](#property-names-are-type-checked)). |
| `PropertyNameOf<T>` | The property names of a type definition or handle `T`, `"id"` included. |
