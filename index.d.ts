type BindingSourceScopeSpec = {
	readonly kind: "parent";
} | {
	readonly kind: "dependencyResource";
	readonly sourcePackageId: string;
	readonly resourceKind: "masterData" | "userData";
	readonly resourceId: string;
};
interface BindingSourceDirectTerminal {
	readonly kind: "direct";
	readonly target: MountTarget;
	readonly propertyName: string;
}
interface BindingSourceIdRefHop {
	readonly refPropertyName: string;
	readonly target: LazyDomainTypeTarget;
}
interface BindingSourceIdRefTerminal {
	readonly kind: "idRef";
	readonly origin: LazyDomainTypeTarget;
	readonly refChain: readonly [
		BindingSourceIdRefHop,
		...BindingSourceIdRefHop[]
	];
	readonly propertyName: string;
}
interface BindingSourceSpec {
	readonly scopes: readonly BindingSourceScopeSpec[];
	readonly terminal: BindingSourceDirectTerminal | BindingSourceIdRefTerminal;
}
export type StaticBindingDirective<T = unknown> = {
	readonly __brand: "BindingDirective";
	readonly kind: "static";
	readonly value: T;
};
type NullBindingDirective = {
	readonly __brand: "BindingDirective";
	readonly kind: "null";
};
type RuntimeBindingDirective = {
	readonly __brand: "BindingDirective";
} & ({
	readonly kind: "domainProperty";
	readonly source: BindingSourceSpec;
} | {
	readonly kind: "domainPropertyKey";
	readonly source: BindingSourceSpec;
	readonly suffix: string;
} | {
	readonly kind: "skip";
} | {
	readonly kind: "null";
} | {
	readonly kind: "expression";
	readonly expression: string;
} | {
	readonly kind: "resourceKey";
} | {
	readonly kind: "placeholder";
	readonly value: string;
} | {
	readonly kind: "domainProperties";
	readonly sources: readonly BindingSourceSpec[];
});
type StaticBindingValueInner<T> = T extends readonly (infer Item)[] ? readonly StaticBindingValue<Item>[] | null : T extends object ? {
	readonly [K in keyof T]: StaticBindingValue<T[K]>;
} | null : T | null;
type StaticBindingValue<T> = StaticBindingValueInner<Exclude<T, undefined>>;
type BindingDirective<T = unknown> = StaticBindingDirective<StaticBindingValue<T>> | RuntimeBindingDirective;
type BindingRecord<S> = {
	readonly [K in keyof S & string]?: NonNullable<S[K]> extends readonly unknown[] ? BindingDirective<S[K]> : NonNullable<S[K]> extends object ? BindingDirective<S[K]> | BindingRecord<NonNullable<S[K]>> : BindingDirective<S[K]>;
};
type FixedBindingDirective<T> = StaticBindingDirective<StaticBindingValue<T>> | NullBindingDirective;
type FixedBindingRecord<S> = {
	readonly [K in keyof S & string]?: NonNullable<S[K]> extends readonly unknown[] ? FixedBindingDirective<S[K]> : NonNullable<S[K]> extends object ? FixedBindingDirective<S[K]> | FixedBindingRecord<NonNullable<S[K]>> : FixedBindingDirective<S[K]>;
};
type UntypedBindingRecord = {
	readonly [parameterName: string]: BindingDirective | UntypedBindingRecord | undefined;
};
type ArrayPropertyNameOf<S> = keyof {
	[K in keyof S & string as NonNullable<S[K]> extends readonly unknown[] ? K : never]: 0;
} & string;
interface SourceHelper {
	direct<TTarget extends MountTarget>(target: TTarget, propertyName: PropertyNameOf<TTarget> | PropertyIdText): BindingSourceSpec;
	idRef(origin: LazyDomainTypeTarget, refChain: readonly [
		BindingSourceIdRefHop,
		...BindingSourceIdRefHop[]
	], propertyName: string): BindingSourceSpec;
	parent(innerSource: BindingSourceSpec): BindingSourceSpec;
	dependencyResource(sourcePackageId: string, resourceKind: "masterData" | "userData", resourceId: string, innerSource: BindingSourceSpec): BindingSourceSpec;
}
export declare const Source: SourceHelper;
type WidenLiteral<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T;
export declare const Bind: {
	readonly static: <T>(value: T) => StaticBindingDirective<WidenLiteral<T>>;
	readonly domainProperty: (source: BindingSourceSpec) => RuntimeBindingDirective;
	readonly domainPropertyKey: (source: BindingSourceSpec, suffix: string) => RuntimeBindingDirective;
	readonly skip: () => RuntimeBindingDirective;
	readonly null: () => NullBindingDirective;
	readonly nulls: <TName extends string>(...parameterNames: readonly TName[]) => Partial<Readonly<Record<TName, NullBindingDirective>>>;
	readonly expression: (expression: string) => RuntimeBindingDirective;
	readonly resourceKey: () => RuntimeBindingDirective;
	readonly placeholder: (value: string) => RuntimeBindingDirective;
	readonly domainProperties: (sources: readonly BindingSourceSpec[]) => RuntimeBindingDirective;
};
interface AccountNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: AccountTransactionSettingV2Schema;
	readonly changePasswordIfTakeOver?: boolean;
	readonly differentUserIdForLoginAndDataRetention?: boolean;
	readonly createAccountScript?: AccountScriptSettingSchema;
	readonly authenticationScript?: AccountScriptSettingSchema;
	readonly createTakeOverScript?: AccountScriptSettingSchema;
	readonly doTakeOverScript?: AccountScriptSettingSchema;
	readonly banScript?: AccountScriptSettingSchema;
	readonly unBanScript?: AccountScriptSettingSchema;
	readonly accountDeletionSetting?: AccountAccountDeletionSettingSchema;
	readonly requestDeletionScript?: AccountScriptSettingSchema;
	readonly cancelDeletionScript?: AccountScriptSettingSchema;
	readonly executeDeletionScript?: AccountScriptSettingSchema;
	readonly revocationSetting?: AccountRevocationSettingSchema;
	readonly logSetting?: AccountLogSettingSchema;
}
interface AccountAccountSchema {
	readonly accountId: string;
	readonly userId?: string;
	readonly password: string;
	readonly timeOffset?: number;
	readonly banStatuses?: readonly AccountBanStatusSchema[];
	readonly banned?: boolean;
	readonly lastAuthenticatedAt?: string;
	readonly deletionRequestedAt?: string;
	readonly deletionScheduledAt?: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface AccountTakeOverSchema {
	readonly userId: string;
	readonly type: number;
	readonly userIdentifier: string;
}
interface AccountPlatformIdSchema {
	readonly userId: string;
	readonly type: number;
	readonly userIdentifier: string;
}
interface AccountDataOwnerSchema {
	readonly dataOwnerId: string;
	readonly userId: string;
	readonly name?: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface AccountRevocationResultSchema {
	readonly scheduleKey: string;
	readonly userId: string;
	readonly type: number;
	readonly trigger: string;
	readonly status: string;
	readonly reason?: string;
	readonly attempts?: number;
	readonly requestedAt: string;
}
interface AccountTakeOverTypeModelSchema {
	readonly type: number;
	readonly metadata?: string;
	readonly takeOverMethod?: string;
	readonly openIdConnectSetting?: AccountOpenIdConnectSettingSchema;
	readonly issuedCodeSetting?: AccountIssuedCodeSettingSchema;
}
interface AccountOpenIdConnectSettingSchema {
	readonly configurationPath: string;
	readonly clientId: string;
	readonly allowedClientIds?: readonly string[];
	readonly clientSecret?: string;
	readonly appleTeamId?: string;
	readonly appleKeyId?: string;
	readonly applePrivateKeyPem?: string;
	readonly doneEndpointUrl?: string;
	readonly additionalScopeValues?: readonly AccountScopeValueSchema[];
	readonly additionalReturnValues?: readonly string[];
}
interface AccountIssuedCodeSettingSchema {
	readonly expiresDays: number;
	readonly maxFailedAttempts?: number;
	readonly deleteOnUse?: boolean;
}
interface AccountScopeValueSchema {
	readonly key: string;
	readonly value?: string;
}
interface AccountPlatformUserSchema {
	readonly type: number;
	readonly userIdentifier: string;
	readonly userId: string;
}
interface AccountBanStatusSchema {
	readonly reason: string;
	readonly releaseTimestamp: string;
}
interface AccountGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface AccountScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface AccountLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface AccountAccountDeletionSettingSchema {
	readonly gracePeriodMinutes?: number;
	readonly loginDuringGracePeriod?: string;
	readonly cleanUserDataScope?: string;
	readonly allowImmediateDeletion?: boolean;
}
interface AccountRevocationSettingSchema {
	readonly revokeOnDeleteTakeOver?: boolean;
	readonly revokeOnDeleteAccount?: boolean;
}
interface AccountTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface AccountTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface AccountModelRegistry {
	Namespace: AccountNamespaceSchema;
	Account: AccountAccountSchema;
	TakeOver: AccountTakeOverSchema;
	PlatformId: AccountPlatformIdSchema;
	DataOwner: AccountDataOwnerSchema;
	RevocationResult: AccountRevocationResultSchema;
	TakeOverTypeModel: AccountTakeOverTypeModelSchema;
	OpenIdConnectSetting: AccountOpenIdConnectSettingSchema;
	IssuedCodeSetting: AccountIssuedCodeSettingSchema;
	ScopeValue: AccountScopeValueSchema;
	PlatformUser: AccountPlatformUserSchema;
	BanStatus: AccountBanStatusSchema;
	GitHubCheckoutSetting: AccountGitHubCheckoutSettingSchema;
	ScriptSetting: AccountScriptSettingSchema;
	LogSetting: AccountLogSettingSchema;
	AccountDeletionSetting: AccountAccountDeletionSettingSchema;
	RevocationSetting: AccountRevocationSettingSchema;
	TransactionSetting: AccountTransactionSettingSchema;
	TransactionSettingV2: AccountTransactionSettingV2Schema;
}
interface AdRewardNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: AdRewardTransactionSettingV2Schema;
	readonly admob?: AdRewardAdMobSchema;
	readonly unityAd?: AdRewardUnityAdSchema;
	readonly appLovinMaxes?: readonly AdRewardAppLovinMaxSchema[];
	readonly acquirePointScript?: AdRewardScriptSettingSchema;
	readonly consumePointScript?: AdRewardScriptSettingSchema;
	readonly changePointNotification: AdRewardNotificationSettingSchema;
	readonly logSetting?: AdRewardLogSettingSchema;
}
interface AdRewardPointSchema {
	readonly pointId: string;
	readonly userId: string;
	readonly point?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface AdRewardAdMobSchema {
	readonly allowAdUnitIds: readonly string[];
}
interface AdRewardUnityAdSchema {
	readonly keys?: readonly string[];
}
interface AdRewardAppLovinMaxSchema {
	readonly allowAdUnitId: string;
	readonly eventKey: string;
}
interface AdRewardScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface AdRewardNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly AdRewardMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface AdRewardMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface AdRewardLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface AdRewardTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface AdRewardTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface AdRewardAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface AdRewardModelRegistry {
	Namespace: AdRewardNamespaceSchema;
	Point: AdRewardPointSchema;
	AdMob: AdRewardAdMobSchema;
	UnityAd: AdRewardUnityAdSchema;
	AppLovinMax: AdRewardAppLovinMaxSchema;
	ScriptSetting: AdRewardScriptSettingSchema;
	NotificationSetting: AdRewardNotificationSettingSchema;
	MobileNotificationMessage: AdRewardMobileNotificationMessageSchema;
	LogSetting: AdRewardLogSettingSchema;
	TransactionSetting: AdRewardTransactionSettingSchema;
	TransactionSettingV2: AdRewardTransactionSettingV2Schema;
	AcquireAction: AdRewardAcquireActionSchema;
}
interface AuthAccessTokenSchema {
	readonly userId: string;
	readonly federationFromUserId?: string;
	readonly expire?: string;
	readonly timeOffset?: number;
}
interface AuthModelRegistry {
	AccessToken: AuthAccessTokenSchema;
}
interface BuffNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: BuffTransactionSettingV2Schema;
	readonly applyBuffScript?: BuffScriptSettingSchema;
	readonly logSetting?: BuffLogSettingSchema;
}
interface BuffBuffTargetModelSchema {
	readonly targetModelName: string;
	readonly targetFieldName: string;
	readonly conditionGrns: readonly BuffBuffTargetGrnSchema[];
	readonly rate: number;
}
interface BuffBuffTargetActionSchema {
	readonly targetActionName: string;
	readonly targetFieldName: string;
	readonly conditionGrns: readonly BuffBuffTargetGrnSchema[];
	readonly rate: number;
}
interface BuffBuffTargetGrnSchema {
	readonly targetModelName: string;
	readonly targetGrn: string;
}
interface BuffBuffEntryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly expression: string;
	readonly targetType: string;
	readonly targetModel?: BuffBuffTargetModelSchema;
	readonly targetAction?: BuffBuffTargetActionSchema;
	readonly priority: number;
	readonly applyPeriodScheduleEventId?: string;
}
interface BuffOverrideBuffRateSchema {
	readonly name: string;
	readonly rate: number;
}
interface BuffScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface BuffGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface BuffLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface BuffTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface BuffTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface BuffModelRegistry {
	Namespace: BuffNamespaceSchema;
	BuffTargetModel: BuffBuffTargetModelSchema;
	BuffTargetAction: BuffBuffTargetActionSchema;
	BuffTargetGrn: BuffBuffTargetGrnSchema;
	BuffEntryModel: BuffBuffEntryModelSchema;
	OverrideBuffRate: BuffOverrideBuffRateSchema;
	ScriptSetting: BuffScriptSettingSchema;
	GitHubCheckoutSetting: BuffGitHubCheckoutSettingSchema;
	LogSetting: BuffLogSettingSchema;
	TransactionSetting: BuffTransactionSettingSchema;
	TransactionSettingV2: BuffTransactionSettingV2Schema;
}
interface TransactionAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface TransactionConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface TransactionVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface TransactionConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface TransactionModelRegistry {
	AcquireAction: TransactionAcquireActionSchema;
	ConsumeAction: TransactionConsumeActionSchema;
	VerifyAction: TransactionVerifyActionSchema;
	Config: TransactionConfigSchema;
}
interface ChatNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: ChatTransactionSettingV2Schema;
	readonly allowCreateRoom?: boolean;
	readonly messageLifeTimeDays?: number;
	readonly enableBackendPostBan?: boolean;
	readonly postMessageScript?: ChatScriptSettingSchema;
	readonly createRoomScript?: ChatScriptSettingSchema;
	readonly deleteRoomScript?: ChatScriptSettingSchema;
	readonly subscribeRoomScript?: ChatScriptSettingSchema;
	readonly unsubscribeRoomScript?: ChatScriptSettingSchema;
	readonly postNotification: ChatNotificationSettingSchema;
	readonly logSetting?: ChatLogSettingSchema;
}
interface ChatRoomSchema {
	readonly name?: string;
	readonly userId?: string;
	readonly metadata?: string;
	readonly whiteListUserIds?: readonly string[];
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
}
interface ChatMessageSchema {
	readonly roomName?: string;
	readonly userId: string;
	readonly category?: number;
	readonly metadata: string;
}
interface ChatSubscribeSchema {
	readonly subscribeId: string;
	readonly userId: string;
	readonly roomName: string;
	readonly notificationTypes?: readonly ChatNotificationTypeSchema[];
	readonly createdAt?: string;
	readonly expiresAt?: string;
	readonly revision?: number;
}
interface ChatPostBanSchema {
	readonly postBanId: string;
	readonly name?: string;
	readonly userId: string;
	readonly roomName?: string;
	readonly reason?: string;
	readonly releaseAt?: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface ChatCategoryModelSchema {
	readonly category: number;
	readonly rejectAccessTokenPost?: string;
}
interface ChatNotificationTypeSchema {
	readonly category?: number;
	readonly enableTransferMobilePushNotification?: boolean;
}
interface ChatTimeSpanSchema {
	readonly days?: number;
	readonly hours?: number;
	readonly minutes?: number;
}
interface ChatScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface ChatNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly ChatMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface ChatMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface ChatLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ChatTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ChatTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ChatGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ChatVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ChatModelRegistry {
	Namespace: ChatNamespaceSchema;
	Room: ChatRoomSchema;
	Message: ChatMessageSchema;
	Subscribe: ChatSubscribeSchema;
	PostBan: ChatPostBanSchema;
	CategoryModel: ChatCategoryModelSchema;
	NotificationType: ChatNotificationTypeSchema;
	TimeSpan: ChatTimeSpanSchema;
	ScriptSetting: ChatScriptSettingSchema;
	NotificationSetting: ChatNotificationSettingSchema;
	MobileNotificationMessage: ChatMobileNotificationMessageSchema;
	LogSetting: ChatLogSettingSchema;
	TransactionSetting: ChatTransactionSettingSchema;
	TransactionSettingV2: ChatTransactionSettingV2Schema;
	GitHubCheckoutSetting: ChatGitHubCheckoutSettingSchema;
	VerifyAction: ChatVerifyActionSchema;
}
interface DatastoreNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: DatastoreTransactionSettingV2Schema;
	readonly doneUploadScript?: DatastoreScriptSettingSchema;
	readonly logSetting?: DatastoreLogSettingSchema;
}
interface DatastoreScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface DatastoreDataObjectSchema {
	readonly dataObjectId: string;
	readonly name?: string;
	readonly userId: string;
	readonly scope?: string;
	readonly allowUserIds?: readonly string[];
	readonly status: string;
	readonly generation?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface DatastoreDataObjectHistorySchema {
	readonly dataObjectHistoryId: string;
	readonly dataObjectName?: string;
	readonly generation: string;
	readonly contentLength: number;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface DatastoreLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface DatastoreTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface DatastoreTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface DatastoreModelRegistry {
	Namespace: DatastoreNamespaceSchema;
	ScriptSetting: DatastoreScriptSettingSchema;
	DataObject: DatastoreDataObjectSchema;
	DataObjectHistory: DatastoreDataObjectHistorySchema;
	LogSetting: DatastoreLogSettingSchema;
	TransactionSetting: DatastoreTransactionSettingSchema;
	TransactionSettingV2: DatastoreTransactionSettingV2Schema;
}
interface DeployStackSchema {
	readonly name: string;
	readonly description?: string;
	readonly template: string;
	readonly status?: string;
}
interface DeployResourceSchema {
	readonly type: string;
	readonly name: string;
	readonly request: string;
	readonly response: string;
	readonly rollbackContext?: string;
	readonly rollbackRequest?: string;
	readonly rollbackAfter?: readonly string[];
	readonly outputFields?: readonly DeployOutputFieldSchema[];
	readonly workId: string;
}
interface DeployEventSchema {
	readonly resourceName: string;
	readonly type: string;
	readonly message?: string;
}
interface DeployOutputSchema {
	readonly name: string;
	readonly value?: string;
}
interface DeployOutputFieldSchema {
	readonly name: string;
	readonly fieldName: string;
}
interface DeployChangeSetSchema {
	readonly resourceName: string;
	readonly resourceType: string;
	readonly operation: string;
}
interface DeployGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface DeployStackParameterSchema {
	readonly name: string;
	readonly value?: string;
	readonly usePreviousValue?: boolean;
}
interface DeployModelRegistry {
	Stack: DeployStackSchema;
	Resource: DeployResourceSchema;
	Event: DeployEventSchema;
	Output: DeployOutputSchema;
	OutputField: DeployOutputFieldSchema;
	ChangeSet: DeployChangeSetSchema;
	GitHubCheckoutSetting: DeployGitHubCheckoutSettingSchema;
	StackParameter: DeployStackParameterSchema;
}
interface DictionaryNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: DictionaryTransactionSettingV2Schema;
	readonly entryScript?: DictionaryScriptSettingSchema;
	readonly duplicateEntryScript?: string;
	readonly logSetting?: DictionaryLogSettingSchema;
}
interface DictionaryEntryModelSchema {
	readonly name: string;
	readonly metadata?: string;
}
interface DictionaryEntrySchema {
	readonly entryId?: string;
	readonly userId?: string;
	readonly name: string;
	readonly acquiredAt?: string;
}
interface DictionaryLikeSchema {
	readonly likeId?: string;
	readonly userId?: string;
	readonly name: string;
}
interface DictionaryConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface DictionaryGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface DictionaryScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface DictionaryLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface DictionaryTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface DictionaryTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface DictionaryAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface DictionaryModelRegistry {
	Namespace: DictionaryNamespaceSchema;
	EntryModel: DictionaryEntryModelSchema;
	Entry: DictionaryEntrySchema;
	Like: DictionaryLikeSchema;
	Config: DictionaryConfigSchema;
	GitHubCheckoutSetting: DictionaryGitHubCheckoutSettingSchema;
	ScriptSetting: DictionaryScriptSettingSchema;
	LogSetting: DictionaryLogSettingSchema;
	TransactionSetting: DictionaryTransactionSettingSchema;
	TransactionSettingV2: DictionaryTransactionSettingV2Schema;
	AcquireAction: DictionaryAcquireActionSchema;
}
interface DistributorNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: DistributorTransactionSettingV2Schema;
	readonly assumeUserId?: string;
	readonly autoRunStampSheetNotification: DistributorNotificationSettingSchema;
	readonly autoRunTransactionNotification: DistributorNotificationSettingSchema;
	readonly logSetting?: DistributorLogSettingSchema;
}
interface DistributorDistributorModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly inboxNamespaceId?: string;
	readonly whiteListTargetIds?: readonly string[];
}
interface DistributorStampSheetResultSchema {
	readonly stampSheetResultId: string;
	readonly userId: string;
	readonly transactionId: string;
	readonly verifyTaskRequests?: readonly TransactionVerifyActionSchema[];
	readonly taskRequests?: readonly TransactionConsumeActionSchema[];
	readonly sheetRequest: TransactionAcquireActionSchema;
	readonly verifyTaskResultCodes?: readonly number[];
	readonly verifyTaskResults?: readonly string[];
	readonly taskResultCodes?: readonly number[];
	readonly taskResults?: readonly string[];
	readonly sheetResultCode?: number;
	readonly sheetResult?: string;
	readonly nextTransactionId?: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface DistributorBatchRequestPayloadSchema {
	readonly requestId: string;
	readonly service: string;
	readonly methodName: string;
	readonly parameter: string;
}
interface DistributorBatchResultPayloadSchema {
	readonly requestId: string;
	readonly statusCode: number;
	readonly resultPayload: string;
}
interface DistributorUserDataEntrySchema {
	readonly service: string;
	readonly namespaceName: string;
	readonly kind: string;
	readonly payload: string;
}
interface DistributorMasterDataEntrySchema {
	readonly service: string;
	readonly namespaceName: string;
	readonly kind: string;
	readonly payload: string;
}
interface DistributorMasterDataTargetSchema {
	readonly service: string;
	readonly namespaceName: string;
}
interface DistributorAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface DistributorConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface DistributorVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface DistributorTransactionResultSchema {
	readonly transactionResultId: string;
	readonly userId: string;
	readonly transactionId: string;
	readonly verifyResults?: readonly DistributorVerifyActionResultSchema[];
	readonly consumeResults?: readonly DistributorConsumeActionResultSchema[];
	readonly acquireResults?: readonly DistributorAcquireActionResultSchema[];
	readonly hasError?: boolean;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface DistributorAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface DistributorConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface DistributorVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface DistributorConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface DistributorGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface DistributorDistributeResourceSchema {
	readonly action: string;
	readonly request: string;
}
interface DistributorLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface DistributorTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface DistributorTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface DistributorNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly DistributorMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface DistributorMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface DistributorModelRegistry {
	Namespace: DistributorNamespaceSchema;
	DistributorModel: DistributorDistributorModelSchema;
	StampSheetResult: DistributorStampSheetResultSchema;
	BatchRequestPayload: DistributorBatchRequestPayloadSchema;
	BatchResultPayload: DistributorBatchResultPayloadSchema;
	UserDataEntry: DistributorUserDataEntrySchema;
	MasterDataEntry: DistributorMasterDataEntrySchema;
	MasterDataTarget: DistributorMasterDataTargetSchema;
	AcquireAction: DistributorAcquireActionSchema;
	ConsumeAction: DistributorConsumeActionSchema;
	VerifyAction: DistributorVerifyActionSchema;
	TransactionResult: DistributorTransactionResultSchema;
	AcquireActionResult: DistributorAcquireActionResultSchema;
	ConsumeActionResult: DistributorConsumeActionResultSchema;
	VerifyActionResult: DistributorVerifyActionResultSchema;
	Config: DistributorConfigSchema;
	GitHubCheckoutSetting: DistributorGitHubCheckoutSettingSchema;
	DistributeResource: DistributorDistributeResourceSchema;
	LogSetting: DistributorLogSettingSchema;
	TransactionSetting: DistributorTransactionSettingSchema;
	TransactionSettingV2: DistributorTransactionSettingV2Schema;
	NotificationSetting: DistributorNotificationSettingSchema;
	MobileNotificationMessage: DistributorMobileNotificationMessageSchema;
}
interface EnchantNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: EnchantTransactionSettingV2Schema;
	readonly logSetting?: EnchantLogSettingSchema;
}
interface EnchantBalanceParameterModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly totalValue: number;
	readonly initialValueStrategy?: string;
	readonly parameters: readonly EnchantBalanceParameterValueModelSchema[];
}
interface EnchantRarityParameterModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly maximumParameterCount: number;
	readonly parameterCounts: readonly EnchantRarityParameterCountModelSchema[];
	readonly parameters: readonly EnchantRarityParameterValueModelSchema[];
}
interface EnchantBalanceParameterStatusSchema {
	readonly balanceParameterStatusId: string;
	readonly userId: string;
	readonly parameterName: string;
	readonly propertyId: string;
	readonly parameterValues: readonly EnchantBalanceParameterValueSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface EnchantRarityParameterStatusSchema {
	readonly rarityParameterStatusId: string;
	readonly userId: string;
	readonly parameterName: string;
	readonly propertyId: string;
	readonly parameterValues?: readonly EnchantRarityParameterValueSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface EnchantBalanceParameterValueModelSchema {
	readonly name: string;
	readonly metadata?: string;
}
interface EnchantRarityParameterCountModelSchema {
	readonly count: number;
	readonly weight: number;
}
interface EnchantRarityParameterValueModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly resourceName: string;
	readonly resourceValue: number;
	readonly weight: number;
}
interface EnchantBalanceParameterValueSchema {
	readonly name: string;
	readonly value: number;
}
interface EnchantRarityParameterValueSchema {
	readonly name: string;
	readonly resourceName: string;
	readonly resourceValue: number;
}
interface EnchantVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface EnchantConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface EnchantAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface EnchantTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface EnchantConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface EnchantGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface EnchantScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface EnchantLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface EnchantTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface EnchantTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface EnchantModelRegistry {
	Namespace: EnchantNamespaceSchema;
	BalanceParameterModel: EnchantBalanceParameterModelSchema;
	RarityParameterModel: EnchantRarityParameterModelSchema;
	BalanceParameterStatus: EnchantBalanceParameterStatusSchema;
	RarityParameterStatus: EnchantRarityParameterStatusSchema;
	BalanceParameterValueModel: EnchantBalanceParameterValueModelSchema;
	RarityParameterCountModel: EnchantRarityParameterCountModelSchema;
	RarityParameterValueModel: EnchantRarityParameterValueModelSchema;
	BalanceParameterValue: EnchantBalanceParameterValueSchema;
	RarityParameterValue: EnchantRarityParameterValueSchema;
	VerifyActionResult: EnchantVerifyActionResultSchema;
	ConsumeActionResult: EnchantConsumeActionResultSchema;
	AcquireActionResult: EnchantAcquireActionResultSchema;
	TransactionResult: EnchantTransactionResultSchema;
	Config: EnchantConfigSchema;
	GitHubCheckoutSetting: EnchantGitHubCheckoutSettingSchema;
	ScriptSetting: EnchantScriptSettingSchema;
	LogSetting: EnchantLogSettingSchema;
	TransactionSetting: EnchantTransactionSettingSchema;
	TransactionSettingV2: EnchantTransactionSettingV2Schema;
}
interface EnhanceNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: EnhanceTransactionSettingV2Schema;
	readonly enhanceScript?: EnhanceScriptSettingSchema;
	readonly logSetting?: EnhanceLogSettingSchema;
}
interface EnhanceRateModelSchema {
	readonly name: string;
	readonly description?: string;
	readonly metadata?: string;
	readonly targetInventoryModelId: string;
	readonly acquireExperienceSuffix: string;
	readonly materialInventoryModelId: string;
	readonly acquireExperienceHierarchy?: readonly string[];
	readonly experienceModelId: string;
	readonly bonusRates?: readonly EnhanceBonusRateSchema[];
}
interface EnhanceUnleashRateModelSchema {
	readonly name: string;
	readonly description?: string;
	readonly metadata?: string;
	readonly targetInventoryModelId: string;
	readonly gradeModelId: string;
	readonly groupKeyHierarchy?: readonly string[];
	readonly gradeEntries: readonly EnhanceUnleashRateEntryModelSchema[];
}
interface EnhanceProgressSchema {
	readonly progressId: string;
	readonly userId: string;
	readonly rateName: string;
	readonly name?: string;
	readonly propertyId: string;
	readonly experienceValue: number;
	readonly rate: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface EnhanceBonusRateSchema {
	readonly rate?: number;
	readonly weight?: number;
}
interface EnhanceMaterialSchema {
	readonly materialItemSetId: string;
	readonly count?: number;
}
interface EnhanceUnleashRateEntryModelSchema {
	readonly gradeValue: number;
	readonly type?: string;
	readonly needCount?: number;
	readonly recipes?: readonly EnhanceUnleashRecipeSchema[];
}
interface EnhanceUnleashRecipeSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly targetGroupKeys?: readonly string[];
	readonly materials: readonly EnhanceUnleashMaterialSchema[];
}
interface EnhanceUnleashMaterialSchema {
	readonly name: string;
	readonly materialType: string;
	readonly individualSetting?: EnhanceUnleashIndividualMaterialSettingSchema;
	readonly quantitySetting?: EnhanceUnleashQuantityMaterialSettingSchema;
}
interface EnhanceUnleashIndividualMaterialSettingSchema {
	readonly matchType: string;
	readonly gradeCondition?: string;
	readonly gradeValue?: number;
	readonly count: number;
}
interface EnhanceUnleashQuantityMaterialSettingSchema {
	readonly matchType: string;
	readonly materialInventoryModelId?: string;
	readonly itemModelId?: string;
	readonly count: number;
}
interface EnhanceUnleashMaterialSelectionSchema {
	readonly name: string;
	readonly itemSetIds: readonly string[];
}
interface EnhanceConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface EnhanceVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface EnhanceConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface EnhanceAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface EnhanceTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface EnhanceGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface EnhanceScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface EnhanceLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface EnhanceTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface EnhanceTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface EnhanceAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface EnhanceModelRegistry {
	Namespace: EnhanceNamespaceSchema;
	RateModel: EnhanceRateModelSchema;
	UnleashRateModel: EnhanceUnleashRateModelSchema;
	Progress: EnhanceProgressSchema;
	BonusRate: EnhanceBonusRateSchema;
	Material: EnhanceMaterialSchema;
	UnleashRateEntryModel: EnhanceUnleashRateEntryModelSchema;
	UnleashRecipe: EnhanceUnleashRecipeSchema;
	UnleashMaterial: EnhanceUnleashMaterialSchema;
	UnleashIndividualMaterialSetting: EnhanceUnleashIndividualMaterialSettingSchema;
	UnleashQuantityMaterialSetting: EnhanceUnleashQuantityMaterialSettingSchema;
	UnleashMaterialSelection: EnhanceUnleashMaterialSelectionSchema;
	Config: EnhanceConfigSchema;
	VerifyActionResult: EnhanceVerifyActionResultSchema;
	ConsumeActionResult: EnhanceConsumeActionResultSchema;
	AcquireActionResult: EnhanceAcquireActionResultSchema;
	TransactionResult: EnhanceTransactionResultSchema;
	GitHubCheckoutSetting: EnhanceGitHubCheckoutSettingSchema;
	ScriptSetting: EnhanceScriptSettingSchema;
	LogSetting: EnhanceLogSettingSchema;
	TransactionSetting: EnhanceTransactionSettingSchema;
	TransactionSettingV2: EnhanceTransactionSettingV2Schema;
	AcquireAction: EnhanceAcquireActionSchema;
}
interface ExchangeNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly enableDirectExchange?: boolean;
	readonly enableAwaitExchange?: boolean;
	readonly transactionSettingV2?: ExchangeTransactionSettingV2Schema;
	readonly exchangeScript?: ExchangeScriptSettingSchema;
	readonly incrementalExchangeScript?: ExchangeScriptSettingSchema;
	readonly acquireAwaitScript?: ExchangeScriptSettingSchema;
	readonly logSetting?: ExchangeLogSettingSchema;
}
interface ExchangeRateModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly timingType?: string;
	readonly lockTime?: number;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly cancelMode?: string;
	readonly cancelAcquireActions?: readonly TransactionAcquireActionSchema[];
}
interface ExchangeIncrementalRateModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly consumeAction: TransactionConsumeActionSchema;
	readonly calculateType: string;
	readonly baseValue?: number;
	readonly coefficientValue?: number;
	readonly calculateScriptId?: string;
	readonly exchangeCountId: string;
	readonly maximumExchangeCount?: number;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface ExchangeAwaitSchema {
	readonly awaitId: string;
	readonly userId: string;
	readonly rateName: string;
	readonly name?: string;
	readonly count?: number;
	readonly skipSeconds?: number;
	readonly config?: readonly TransactionConfigSchema[];
	readonly revertAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly acquirableAt?: string;
	readonly exchangedAt?: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface ExchangeLogCostSchema {
	readonly base: number;
	readonly adds: readonly number[];
	readonly subs?: readonly number[];
}
interface ExchangeLogRateSchema {
	readonly base: number;
	readonly logs: readonly number[];
}
interface ExchangeAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ExchangeConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ExchangeVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ExchangeConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface ExchangeVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface ExchangeConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface ExchangeAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface ExchangeTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface ExchangeGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ExchangeScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface ExchangeLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ExchangeTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ExchangeTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ExchangeModelRegistry {
	Namespace: ExchangeNamespaceSchema;
	RateModel: ExchangeRateModelSchema;
	IncrementalRateModel: ExchangeIncrementalRateModelSchema;
	Await: ExchangeAwaitSchema;
	LogCost: ExchangeLogCostSchema;
	LogRate: ExchangeLogRateSchema;
	AcquireAction: ExchangeAcquireActionSchema;
	ConsumeAction: ExchangeConsumeActionSchema;
	VerifyAction: ExchangeVerifyActionSchema;
	Config: ExchangeConfigSchema;
	VerifyActionResult: ExchangeVerifyActionResultSchema;
	ConsumeActionResult: ExchangeConsumeActionResultSchema;
	AcquireActionResult: ExchangeAcquireActionResultSchema;
	TransactionResult: ExchangeTransactionResultSchema;
	GitHubCheckoutSetting: ExchangeGitHubCheckoutSettingSchema;
	ScriptSetting: ExchangeScriptSettingSchema;
	LogSetting: ExchangeLogSettingSchema;
	TransactionSetting: ExchangeTransactionSettingSchema;
	TransactionSettingV2: ExchangeTransactionSettingV2Schema;
}
interface ExperienceNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: ExperienceTransactionSettingV2Schema;
	readonly rankCapScriptId?: string;
	readonly changeExperienceScript?: ExperienceScriptSettingSchema;
	readonly changeRankScript?: ExperienceScriptSettingSchema;
	readonly changeRankCapScript?: ExperienceScriptSettingSchema;
	readonly overflowExperienceScript?: string;
	readonly logSetting?: ExperienceLogSettingSchema;
}
interface ExperienceExperienceModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly defaultExperience?: number;
	readonly defaultRankCap: number;
	readonly maxRankCap: number;
	readonly rankThreshold: ExperienceThresholdSchema;
	readonly levelSync?: ExperienceLevelSyncSettingSchema;
	readonly acquireActionRates?: readonly ExperienceAcquireActionRateSchema[];
}
interface ExperienceThresholdSchema {
	readonly metadata?: string;
	readonly values: readonly number[];
}
interface ExperienceAcquireActionRateSchema {
	readonly name: string;
	readonly mode?: string;
	readonly rates?: readonly number[];
	readonly bigRates?: readonly string[];
}
interface ExperienceLevelSyncSettingSchema {
	readonly sourceCount: number;
	readonly initialCapacity: number;
	readonly maxCapacity: number;
	readonly exceedRankCap?: string;
}
interface ExperienceStatusSchema {
	readonly statusId: string;
	readonly experienceName: string;
	readonly userId: string;
	readonly propertyId: string;
	readonly experienceValue?: number;
	readonly rankValue?: number;
	readonly rankCapValue: number;
	readonly effectiveRankValue?: number;
	readonly nextRankUpExperienceValue?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface ExperienceLevelSyncSchema {
	readonly levelSyncId: string;
	readonly experienceName: string;
	readonly userId: string;
	readonly propertyIds?: readonly string[];
	readonly capacity: number;
	readonly syncRankValue?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface ExperienceVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface ExperienceConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface ExperienceAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface ExperienceTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface ExperienceAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ExperienceGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ExperienceScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface ExperienceLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ExperienceTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ExperienceTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ExperienceModelRegistry {
	Namespace: ExperienceNamespaceSchema;
	ExperienceModel: ExperienceExperienceModelSchema;
	Threshold: ExperienceThresholdSchema;
	AcquireActionRate: ExperienceAcquireActionRateSchema;
	LevelSyncSetting: ExperienceLevelSyncSettingSchema;
	Status: ExperienceStatusSchema;
	LevelSync: ExperienceLevelSyncSchema;
	VerifyActionResult: ExperienceVerifyActionResultSchema;
	ConsumeActionResult: ExperienceConsumeActionResultSchema;
	AcquireActionResult: ExperienceAcquireActionResultSchema;
	TransactionResult: ExperienceTransactionResultSchema;
	AcquireAction: ExperienceAcquireActionSchema;
	GitHubCheckoutSetting: ExperienceGitHubCheckoutSettingSchema;
	ScriptSetting: ExperienceScriptSettingSchema;
	LogSetting: ExperienceLogSettingSchema;
	TransactionSetting: ExperienceTransactionSettingSchema;
	TransactionSettingV2: ExperienceTransactionSettingV2Schema;
}
interface FormationNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: FormationTransactionSettingV2Schema;
	readonly updateMoldScript?: FormationScriptSettingSchema;
	readonly updateFormScript?: FormationScriptSettingSchema;
	readonly updatePropertyFormScript?: FormationScriptSettingSchema;
	readonly logSetting?: FormationLogSettingSchema;
}
interface FormationFormModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly slots: readonly FormationSlotModelSchema[];
	readonly enableUniquePropertyId?: string;
	readonly uniquePropertyIdRegex?: string;
}
interface FormationMoldModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly initialMaxCapacity: number;
	readonly maxCapacity: number;
	readonly formModel: FormationFormModelSchema;
}
interface FormationPropertyFormModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly slots: readonly FormationSlotModelSchema[];
	readonly enableUniquePropertyId?: string;
	readonly uniquePropertyIdRegex?: string;
}
interface FormationMoldSchema {
	readonly moldId: string;
	readonly name: string;
	readonly userId: string;
	readonly capacity: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FormationFormSchema {
	readonly formId: string;
	readonly name: string;
	readonly index: number;
	readonly slots?: readonly FormationSlotSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FormationPropertyFormSchema {
	readonly formId: string;
	readonly userId: string;
	readonly name: string;
	readonly propertyId: string;
	readonly slots?: readonly FormationSlotSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FormationSlotSchema {
	readonly name: string;
	readonly propertyId?: string;
	readonly metadata?: string;
}
interface FormationSlotModelSchema {
	readonly name: string;
	readonly propertyRegex?: string;
	readonly metadata?: string;
}
interface FormationSlotWithSignatureSchema {
	readonly name: string;
	readonly propertyType: string;
	readonly body?: string;
	readonly signature?: string;
	readonly metadata?: string;
}
interface FormationAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface FormationConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface FormationVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface FormationConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface FormationAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface FormationTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface FormationGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface FormationScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface FormationLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface FormationTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface FormationTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface FormationModelRegistry {
	Namespace: FormationNamespaceSchema;
	FormModel: FormationFormModelSchema;
	MoldModel: FormationMoldModelSchema;
	PropertyFormModel: FormationPropertyFormModelSchema;
	Mold: FormationMoldSchema;
	Form: FormationFormSchema;
	PropertyForm: FormationPropertyFormSchema;
	Slot: FormationSlotSchema;
	SlotModel: FormationSlotModelSchema;
	SlotWithSignature: FormationSlotWithSignatureSchema;
	AcquireAction: FormationAcquireActionSchema;
	Config: FormationConfigSchema;
	VerifyActionResult: FormationVerifyActionResultSchema;
	ConsumeActionResult: FormationConsumeActionResultSchema;
	AcquireActionResult: FormationAcquireActionResultSchema;
	TransactionResult: FormationTransactionResultSchema;
	GitHubCheckoutSetting: FormationGitHubCheckoutSettingSchema;
	ScriptSetting: FormationScriptSettingSchema;
	LogSetting: FormationLogSettingSchema;
	TransactionSetting: FormationTransactionSettingSchema;
	TransactionSettingV2: FormationTransactionSettingV2Schema;
}
interface FriendNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: FriendTransactionSettingV2Schema;
	readonly enableBlackListRestriction?: boolean;
	readonly followScript?: FriendScriptSettingSchema;
	readonly unfollowScript?: FriendScriptSettingSchema;
	readonly sendRequestScript?: FriendScriptSettingSchema;
	readonly cancelRequestScript?: FriendScriptSettingSchema;
	readonly acceptRequestScript?: FriendScriptSettingSchema;
	readonly rejectRequestScript?: FriendScriptSettingSchema;
	readonly deleteFriendScript?: FriendScriptSettingSchema;
	readonly updateProfileScript?: FriendScriptSettingSchema;
	readonly followNotification?: FriendNotificationSettingSchema;
	readonly receiveRequestNotification: FriendNotificationSettingSchema;
	readonly cancelRequestNotification: FriendNotificationSettingSchema;
	readonly acceptRequestNotification: FriendNotificationSettingSchema;
	readonly rejectRequestNotification: FriendNotificationSettingSchema;
	readonly deleteFriendNotification: FriendNotificationSettingSchema;
	readonly logSetting?: FriendLogSettingSchema;
}
interface FriendProfileSchema {
	readonly profileId: string;
	readonly userId: string;
	readonly publicProfile?: string;
	readonly followerProfile?: string;
	readonly friendProfile?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendFollowSchema {
	readonly followId: string;
	readonly userId: string;
	readonly targetUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendFriendSchema {
	readonly friendId: string;
	readonly userId: string;
	readonly targetUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendSendBoxSchema {
	readonly sendBoxId: string;
	readonly userId: string;
	readonly targetUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendInboxSchema {
	readonly inboxId: string;
	readonly userId: string;
	readonly fromUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendBlackListSchema {
	readonly blackListId: string;
	readonly userId: string;
	readonly targetUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface FriendFollowUserSchema {
	readonly userId: string;
	readonly publicProfile?: string;
	readonly followerProfile?: string;
	/** Loader constructor literal (catalog default: false). */
	readonly withProfile?: boolean;
}
interface FriendFriendUserSchema {
	readonly userId: string;
	readonly publicProfile?: string;
	readonly friendProfile?: string;
	/** Loader constructor literal (catalog default: false). */
	readonly withProfile?: boolean;
}
interface FriendFriendRequestSchema {
	readonly userId: string;
	readonly targetUserId: string;
	readonly publicProfile?: string;
}
interface FriendSendFriendRequestSchema {
	readonly userId: string;
	readonly targetUserId: string;
	readonly publicProfile?: string;
}
interface FriendReceiveFriendRequestSchema {
	readonly userId: string;
	readonly targetUserId: string;
	readonly publicProfile?: string;
}
interface FriendPublicProfileSchema {
	readonly userId: string;
	readonly publicProfile?: string;
}
interface FriendScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface FriendNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly FriendMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface FriendMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface FriendLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface FriendTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface FriendTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface FriendModelRegistry {
	Namespace: FriendNamespaceSchema;
	Profile: FriendProfileSchema;
	Follow: FriendFollowSchema;
	Friend: FriendFriendSchema;
	SendBox: FriendSendBoxSchema;
	Inbox: FriendInboxSchema;
	BlackList: FriendBlackListSchema;
	FollowUser: FriendFollowUserSchema;
	FriendUser: FriendFriendUserSchema;
	FriendRequest: FriendFriendRequestSchema;
	SendFriendRequest: FriendSendFriendRequestSchema;
	ReceiveFriendRequest: FriendReceiveFriendRequestSchema;
	PublicProfile: FriendPublicProfileSchema;
	ScriptSetting: FriendScriptSettingSchema;
	NotificationSetting: FriendNotificationSettingSchema;
	MobileNotificationMessage: FriendMobileNotificationMessageSchema;
	LogSetting: FriendLogSettingSchema;
	TransactionSetting: FriendTransactionSettingSchema;
	TransactionSettingV2: FriendTransactionSettingV2Schema;
}
interface GatewayNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: GatewayTransactionSettingV2Schema;
	readonly firebaseProjectId?: string;
	readonly logSetting?: GatewayLogSettingSchema;
}
interface GatewayWebSocketSessionSchema {
	readonly webSocketSessionId: string;
	readonly connectionId: string;
	readonly namespaceName: string;
	readonly userId: string;
	readonly sessionId?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface GatewayFirebaseTokenSchema {
	readonly firebaseTokenId: string;
	readonly userId: string;
	readonly token: string;
	readonly locale?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface GatewaySendNotificationEntrySchema {
	readonly userId: string;
	readonly issuer: string;
	readonly subject: string;
	readonly payload: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly GatewayMobileNotificationMessageSchema[];
}
interface GatewayMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface GatewayLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface GatewayTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface GatewayTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface GatewayModelRegistry {
	Namespace: GatewayNamespaceSchema;
	WebSocketSession: GatewayWebSocketSessionSchema;
	FirebaseToken: GatewayFirebaseTokenSchema;
	SendNotificationEntry: GatewaySendNotificationEntrySchema;
	MobileNotificationMessage: GatewayMobileNotificationMessageSchema;
	LogSetting: GatewayLogSettingSchema;
	TransactionSetting: GatewayTransactionSettingSchema;
	TransactionSettingV2: GatewayTransactionSettingV2Schema;
}
interface GradeNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: GradeTransactionSettingV2Schema;
	readonly changeGradeScript?: GradeScriptSettingSchema;
	readonly logSetting?: GradeLogSettingSchema;
}
interface GradeGradeModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly defaultGrades?: readonly GradeDefaultGradeModelSchema[];
	readonly experienceModelId: string;
	readonly acquireExperienceSuffix?: string;
	readonly gradeEntries: readonly GradeGradeEntryModelSchema[];
	readonly acquireActionRates?: readonly GradeAcquireActionRateSchema[];
}
interface GradeStatusSchema {
	readonly statusId: string;
	readonly gradeName: string;
	readonly userId: string;
	readonly propertyId: string;
	readonly gradeValue?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface GradeDefaultGradeModelSchema {
	readonly propertyIdRegex: string;
	readonly defaultGradeValue: number;
}
interface GradeGradeEntryModelSchema {
	readonly metadata?: string;
	readonly rankCapValue: number;
	readonly propertyIdRegex: string;
	readonly gradeUpPropertyIdRegex: string;
}
interface GradeAcquireActionRateSchema {
	readonly name: string;
	readonly mode?: string;
	readonly rates?: readonly number[];
	readonly bigRates?: readonly string[];
}
interface GradeAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface GradeVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface GradeConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface GradeAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface GradeTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface GradeGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface GradeScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface GradeLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface GradeTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface GradeTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface GradeModelRegistry {
	Namespace: GradeNamespaceSchema;
	GradeModel: GradeGradeModelSchema;
	Status: GradeStatusSchema;
	DefaultGradeModel: GradeDefaultGradeModelSchema;
	GradeEntryModel: GradeGradeEntryModelSchema;
	AcquireActionRate: GradeAcquireActionRateSchema;
	AcquireAction: GradeAcquireActionSchema;
	VerifyActionResult: GradeVerifyActionResultSchema;
	ConsumeActionResult: GradeConsumeActionResultSchema;
	AcquireActionResult: GradeAcquireActionResultSchema;
	TransactionResult: GradeTransactionResultSchema;
	GitHubCheckoutSetting: GradeGitHubCheckoutSettingSchema;
	ScriptSetting: GradeScriptSettingSchema;
	LogSetting: GradeLogSettingSchema;
	TransactionSetting: GradeTransactionSettingSchema;
	TransactionSettingV2: GradeTransactionSettingV2Schema;
}
interface GuildNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: GuildTransactionSettingV2Schema;
	readonly changeNotification?: GuildNotificationSettingSchema;
	readonly joinNotification?: GuildNotificationSettingSchema;
	readonly leaveNotification?: GuildNotificationSettingSchema;
	readonly changeMemberNotification?: GuildNotificationSettingSchema;
	readonly changeMemberNotificationIgnoreChangeMetadata?: boolean;
	readonly receiveRequestNotification?: GuildNotificationSettingSchema;
	readonly removeRequestNotification?: GuildNotificationSettingSchema;
	readonly createGuildScript?: GuildScriptSettingSchema;
	readonly updateGuildScript?: GuildScriptSettingSchema;
	readonly joinGuildScript?: GuildScriptSettingSchema;
	readonly receiveJoinRequestScript?: GuildScriptSettingSchema;
	readonly leaveGuildScript?: GuildScriptSettingSchema;
	readonly changeRoleScript?: GuildScriptSettingSchema;
	readonly deleteGuildScript?: GuildScriptSettingSchema;
	readonly enableCollaborateChat?: string;
	readonly collaborateChatNamespaceId?: string;
	readonly logSetting?: GuildLogSettingSchema;
}
interface GuildGuildModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly defaultMaximumMemberCount: number;
	readonly maximumMemberCount: number;
	readonly inactivityPeriodDays?: number;
	readonly roles: readonly GuildRoleModelSchema[];
	readonly guildMasterRole: string;
	readonly guildMemberDefaultRole: string;
	readonly rejoinCoolTimeMinutes?: number;
	readonly maxConcurrentJoinGuilds?: number;
	readonly maxConcurrentGuildMasterCount?: number;
}
interface GuildGuildSchema {
	readonly guildModelName: string;
	readonly displayName: string;
	readonly attribute1?: number;
	readonly attribute2?: number;
	readonly attribute3?: number;
	readonly attribute4?: number;
	readonly attribute5?: number;
	readonly metadata?: string;
	readonly joinPolicy: string;
	readonly customRoles?: readonly GuildRoleModelSchema[];
	readonly guildMemberDefaultRole?: string;
	readonly currentMaximumMemberCount: number;
	readonly members?: readonly GuildMemberSchema[];
}
interface GuildJoinedGuildSchema {
	readonly joinedGuildId: string;
	readonly guildModelName: string;
	readonly guildName: string;
	readonly userId: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface GuildLastGuildMasterActivitySchema {
	readonly userId: string;
}
interface GuildRoleModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly policyDocument: string;
}
interface GuildMemberSchema {
	readonly userId: string;
	readonly roleName: string;
	readonly metadata?: string;
}
interface GuildReceiveMemberRequestSchema {
	readonly userId: string;
	readonly targetGuildName: string;
	readonly metadata?: string;
}
interface GuildSendMemberRequestSchema {
	readonly userId: string;
	readonly targetGuildModelName?: string;
	readonly targetGuildName: string;
	readonly metadata?: string;
	readonly createdAt?: string;
}
interface GuildIgnoreUserSchema {
	readonly userId: string;
}
interface GuildVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface GuildConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface GuildAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface GuildTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface GuildTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface GuildTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface GuildNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly GuildMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface GuildMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface GuildScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface GuildLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface GuildGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface GuildAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface GuildModelRegistry {
	Namespace: GuildNamespaceSchema;
	GuildModel: GuildGuildModelSchema;
	Guild: GuildGuildSchema;
	JoinedGuild: GuildJoinedGuildSchema;
	LastGuildMasterActivity: GuildLastGuildMasterActivitySchema;
	RoleModel: GuildRoleModelSchema;
	Member: GuildMemberSchema;
	ReceiveMemberRequest: GuildReceiveMemberRequestSchema;
	SendMemberRequest: GuildSendMemberRequestSchema;
	IgnoreUser: GuildIgnoreUserSchema;
	VerifyActionResult: GuildVerifyActionResultSchema;
	ConsumeActionResult: GuildConsumeActionResultSchema;
	AcquireActionResult: GuildAcquireActionResultSchema;
	TransactionResult: GuildTransactionResultSchema;
	TransactionSetting: GuildTransactionSettingSchema;
	TransactionSettingV2: GuildTransactionSettingV2Schema;
	NotificationSetting: GuildNotificationSettingSchema;
	MobileNotificationMessage: GuildMobileNotificationMessageSchema;
	ScriptSetting: GuildScriptSettingSchema;
	LogSetting: GuildLogSettingSchema;
	GitHubCheckoutSetting: GuildGitHubCheckoutSettingSchema;
	AcquireAction: GuildAcquireActionSchema;
}
interface IdleNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: IdleTransactionSettingV2Schema;
	readonly receiveScript?: IdleScriptSettingSchema;
	readonly overrideAcquireActionsScriptId?: string;
	readonly logSetting?: IdleLogSettingSchema;
}
interface IdleCategoryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly rewardIntervalMinutes: number;
	readonly defaultMaximumIdleMinutes: number;
	readonly rewardResetMode?: string;
	readonly acquireActions?: readonly IdleAcquireActionListSchema[];
	readonly idlePeriodScheduleId?: string;
	readonly receivePeriodScheduleId?: string;
}
interface IdleStatusSchema {
	readonly statusId: string;
	readonly categoryName: string;
	readonly userId: string;
	readonly randomSeed?: number;
	readonly idleMinutes: number;
	readonly nextRewardsAt?: string;
	readonly maximumIdleMinutes?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface IdleVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface IdleConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface IdleAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface IdleTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface IdleConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface IdleAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface IdleAcquireActionListSchema {
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface IdleTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface IdleTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface IdleScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface IdleLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface IdleGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface IdleModelRegistry {
	Namespace: IdleNamespaceSchema;
	CategoryModel: IdleCategoryModelSchema;
	Status: IdleStatusSchema;
	VerifyActionResult: IdleVerifyActionResultSchema;
	ConsumeActionResult: IdleConsumeActionResultSchema;
	AcquireActionResult: IdleAcquireActionResultSchema;
	TransactionResult: IdleTransactionResultSchema;
	Config: IdleConfigSchema;
	AcquireAction: IdleAcquireActionSchema;
	AcquireActionList: IdleAcquireActionListSchema;
	TransactionSetting: IdleTransactionSettingSchema;
	TransactionSettingV2: IdleTransactionSettingV2Schema;
	ScriptSetting: IdleScriptSettingSchema;
	LogSetting: IdleLogSettingSchema;
	GitHubCheckoutSetting: IdleGitHubCheckoutSettingSchema;
}
interface InboxNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly isAutomaticDeletingEnabled?: boolean;
	readonly transactionSettingV2?: InboxTransactionSettingV2Schema;
	readonly receiveMessageScript?: InboxScriptSettingSchema;
	readonly readMessageScript?: InboxScriptSettingSchema;
	readonly deleteMessageScript?: InboxScriptSettingSchema;
	readonly receiveNotification?: InboxNotificationSettingSchema;
	readonly logSetting?: InboxLogSettingSchema;
}
interface InboxMessageSchema {
	readonly messageId: string;
	readonly name?: string;
	readonly userId: string;
	readonly metadata: string;
	readonly isRead?: boolean;
	readonly readAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly receivedAt?: string;
	readonly readAt?: string;
	readonly expiresAt?: string;
	readonly revision?: number;
}
interface InboxGlobalMessageSchema {
	readonly name: string;
	readonly metadata: string;
	readonly readAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly expiresTimeSpan?: InboxTimeSpanSchema;
	readonly messageReceptionPeriodEventId?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
}
interface InboxReceivedSchema {
	readonly receivedId: string;
	readonly userId: string;
	readonly receivedGlobalMessageNames?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface InboxTimeSpanSchema {
	readonly days?: number;
	readonly hours?: number;
	readonly minutes?: number;
}
interface InboxAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface InboxVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface InboxConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface InboxVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface InboxConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface InboxAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface InboxTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface InboxScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface InboxNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly InboxMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface InboxMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface InboxGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface InboxLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface InboxTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface InboxTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface InboxModelRegistry {
	Namespace: InboxNamespaceSchema;
	Message: InboxMessageSchema;
	GlobalMessage: InboxGlobalMessageSchema;
	Received: InboxReceivedSchema;
	TimeSpan: InboxTimeSpanSchema;
	AcquireAction: InboxAcquireActionSchema;
	VerifyAction: InboxVerifyActionSchema;
	Config: InboxConfigSchema;
	VerifyActionResult: InboxVerifyActionResultSchema;
	ConsumeActionResult: InboxConsumeActionResultSchema;
	AcquireActionResult: InboxAcquireActionResultSchema;
	TransactionResult: InboxTransactionResultSchema;
	ScriptSetting: InboxScriptSettingSchema;
	NotificationSetting: InboxNotificationSettingSchema;
	MobileNotificationMessage: InboxMobileNotificationMessageSchema;
	GitHubCheckoutSetting: InboxGitHubCheckoutSettingSchema;
	LogSetting: InboxLogSettingSchema;
	TransactionSetting: InboxTransactionSettingSchema;
	TransactionSettingV2: InboxTransactionSettingV2Schema;
}
interface InventoryNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: InventoryTransactionSettingV2Schema;
	readonly acquireScript?: InventoryScriptSettingSchema;
	readonly overflowScript?: InventoryScriptSettingSchema;
	readonly consumeScript?: InventoryScriptSettingSchema;
	readonly simpleItemAcquireScript?: InventoryScriptSettingSchema;
	readonly simpleItemConsumeScript?: InventoryScriptSettingSchema;
	readonly bigItemAcquireScript?: InventoryScriptSettingSchema;
	readonly bigItemConsumeScript?: InventoryScriptSettingSchema;
	readonly logSetting?: InventoryLogSettingSchema;
}
interface InventoryInventoryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly initialCapacity: number;
	readonly maxCapacity: number;
	readonly protectReferencedItem?: boolean;
	readonly itemModels?: readonly InventoryItemModelSchema[];
}
interface InventoryItemModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly stackingLimit: number;
	readonly allowMultipleStacks: boolean;
	readonly sortValue: number;
}
interface InventorySimpleInventoryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly simpleItemModels?: readonly InventorySimpleItemModelSchema[];
}
interface InventorySimpleItemModelSchema {
	readonly name: string;
	readonly metadata?: string;
}
interface InventoryBigInventoryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly bigItemModels?: readonly InventoryBigItemModelSchema[];
}
interface InventoryBigItemModelSchema {
	readonly name: string;
	readonly metadata?: string;
}
interface InventoryInventorySchema {
	readonly inventoryId: string;
	readonly inventoryName: string;
	readonly userId: string;
	readonly currentInventoryCapacityUsage?: number;
	readonly currentInventoryMaxCapacity: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface InventoryItemSetSchema {
	readonly itemSetId: string;
	readonly name?: string;
	readonly inventoryName: string;
	readonly userId: string;
	readonly itemName: string;
	readonly count: number;
	readonly referenceOf?: readonly string[];
	readonly sortValue: number;
	readonly expiresAt?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
}
interface InventoryReferenceOfSchema {
	readonly referenceOfId: string;
	readonly name: string;
}
interface InventorySimpleInventorySchema {
	readonly inventoryId: string;
	readonly inventoryName: string;
	readonly userId: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface InventorySimpleItemSchema {
	readonly itemId: string;
	readonly userId: string;
	readonly itemName: string;
	readonly count: number;
	readonly revision?: number;
}
interface InventoryBigInventorySchema {
	readonly inventoryId: string;
	readonly inventoryName: string;
	readonly userId: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
}
interface InventoryBigItemSchema {
	readonly itemId: string;
	readonly userId: string;
	readonly itemName: string;
	readonly count: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface InventoryGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface InventoryScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface InventoryLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface InventoryTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface InventoryTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface InventoryAcquireCountSchema {
	readonly itemName: string;
	readonly count: number;
}
interface InventoryConsumeCountSchema {
	readonly itemName: string;
	readonly count: number;
}
interface InventoryHeldCountSchema {
	readonly itemName: string;
	readonly count: number;
}
interface InventoryAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface InventoryModelRegistry {
	Namespace: InventoryNamespaceSchema;
	InventoryModel: InventoryInventoryModelSchema;
	ItemModel: InventoryItemModelSchema;
	SimpleInventoryModel: InventorySimpleInventoryModelSchema;
	SimpleItemModel: InventorySimpleItemModelSchema;
	BigInventoryModel: InventoryBigInventoryModelSchema;
	BigItemModel: InventoryBigItemModelSchema;
	Inventory: InventoryInventorySchema;
	ItemSet: InventoryItemSetSchema;
	ReferenceOf: InventoryReferenceOfSchema;
	SimpleInventory: InventorySimpleInventorySchema;
	SimpleItem: InventorySimpleItemSchema;
	BigInventory: InventoryBigInventorySchema;
	BigItem: InventoryBigItemSchema;
	GitHubCheckoutSetting: InventoryGitHubCheckoutSettingSchema;
	ScriptSetting: InventoryScriptSettingSchema;
	LogSetting: InventoryLogSettingSchema;
	TransactionSetting: InventoryTransactionSettingSchema;
	TransactionSettingV2: InventoryTransactionSettingV2Schema;
	AcquireCount: InventoryAcquireCountSchema;
	ConsumeCount: InventoryConsumeCountSchema;
	HeldCount: InventoryHeldCountSchema;
	AcquireAction: InventoryAcquireActionSchema;
}
interface LimitNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: LimitTransactionSettingV2Schema;
	readonly countUpScript?: LimitScriptSettingSchema;
	readonly logSetting?: LimitLogSettingSchema;
}
interface LimitCounterSchema {
	readonly counterId: string;
	readonly limitName: string;
	readonly name: string;
	readonly userId: string;
	readonly count?: number;
	readonly nextResetAt?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface LimitGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface LimitLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface LimitScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface LimitTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface LimitTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface LimitLimitModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly resetType: string;
	readonly resetDayOfMonth?: number;
	readonly resetDayOfWeek?: string;
	readonly resetHour?: number;
	readonly anchorTimestamp?: string;
	readonly days?: number;
}
interface LimitAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface LimitModelRegistry {
	Namespace: LimitNamespaceSchema;
	Counter: LimitCounterSchema;
	GitHubCheckoutSetting: LimitGitHubCheckoutSettingSchema;
	LogSetting: LimitLogSettingSchema;
	ScriptSetting: LimitScriptSettingSchema;
	TransactionSetting: LimitTransactionSettingSchema;
	TransactionSettingV2: LimitTransactionSettingV2Schema;
	LimitModel: LimitLimitModelSchema;
	AcquireAction: LimitAcquireActionSchema;
}
interface LockNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly logSetting?: LockLogSettingSchema;
}
interface LockMutexSchema {
	readonly mutexId: string;
	readonly userId: string;
	readonly propertyId: string;
	readonly transactionId: string;
	readonly createdAt?: string;
	readonly ttlAt?: string;
	readonly revision?: number;
}
interface LockLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface LockModelRegistry {
	Namespace: LockNamespaceSchema;
	Mutex: LockMutexSchema;
	LogSetting: LockLogSettingSchema;
}
interface LogNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly type?: string;
	readonly gcpCredentialJson?: string;
	readonly bigQueryDatasetName?: string;
	readonly logExpireDays?: number;
	readonly awsRegion?: string;
	readonly awsAccessKeyId?: string;
	readonly awsSecretAccessKey?: string;
	readonly firehoseStreamName?: string;
	readonly firehoseCompressData?: string;
	readonly status?: string;
}
interface LogAccessLogSchema {
	readonly timestamp: string;
	readonly requestId: string;
	readonly service: string;
	readonly method: string;
	readonly userId?: string;
	readonly request: string;
	readonly result: string;
}
interface LogAccessLogCountSchema {
	readonly service?: string;
	readonly method?: string;
	readonly userId?: string;
	readonly count: number;
}
interface LogIssueStampSheetLogSchema {
	readonly timestamp: string;
	readonly transactionId: string;
	readonly service: string;
	readonly method: string;
	readonly userId: string;
	readonly action: string;
	readonly args: string;
	readonly tasks?: readonly string[];
}
interface LogIssueStampSheetLogCountSchema {
	readonly service?: string;
	readonly method?: string;
	readonly userId?: string;
	readonly action?: string;
	readonly count: number;
}
interface LogExecuteStampSheetLogSchema {
	readonly timestamp: string;
	readonly transactionId: string;
	readonly service: string;
	readonly method: string;
	readonly userId: string;
	readonly action: string;
	readonly args: string;
}
interface LogExecuteStampSheetLogCountSchema {
	readonly service?: string;
	readonly method?: string;
	readonly userId?: string;
	readonly action?: string;
	readonly count: number;
}
interface LogExecuteStampTaskLogSchema {
	readonly timestamp: string;
	readonly taskId: string;
	readonly service: string;
	readonly method: string;
	readonly userId: string;
	readonly action: string;
	readonly args: string;
}
interface LogExecuteStampTaskLogCountSchema {
	readonly service?: string;
	readonly method?: string;
	readonly userId?: string;
	readonly action?: string;
	readonly count: number;
}
interface LogInGameLogSchema {
	readonly timestamp: string;
	readonly requestId: string;
	readonly userId?: string;
	readonly tags?: readonly LogInGameLogTagSchema[];
	readonly payload: string;
}
interface LogAccessLogWithTelemetrySchema {
	readonly timestamp: string;
	readonly sourceRequestId: string;
	readonly requestId: string;
	readonly duration: number;
	readonly service: string;
	readonly method: string;
	readonly userId?: string;
	readonly request: string;
	readonly result: string;
	readonly status: string;
}
interface LogInsightSchema {
	readonly host?: string;
	readonly status?: string;
}
interface LogFacetModelSchema {
	readonly field: string;
	readonly type: string;
	readonly displayName: string;
	readonly order?: number;
}
interface LogDashboardSchema {
	readonly displayName: string;
	readonly description?: string;
	readonly payload: string;
}
interface LogAggregationConfigSchema {
	readonly type?: string;
	readonly field?: string;
}
interface LogFacetSchema {
	readonly field: string;
	readonly values?: readonly LogFacetValueCountSchema[];
	readonly range?: LogNumericRangeSchema;
	readonly globalRange?: LogNumericRangeSchema;
}
interface LogFacetValueCountSchema {
	readonly value: string;
	readonly count: number;
}
interface LogLabelSchema {
	readonly key: string;
	readonly value: string;
}
interface LogLogEntrySchema {
	readonly timestamp: string;
	readonly status: string;
	readonly duration?: number;
	readonly line: string;
	readonly labels?: readonly LogLabelSchema[];
}
interface LogNumericRangeSchema {
	readonly min: number;
	readonly max: number;
}
interface LogTimeseriesMetadataSchema {
	readonly keys?: readonly string[];
	readonly groupBy?: readonly string[];
}
interface LogTimeseriesPointSchema {
	readonly timestamp: string;
	readonly values?: readonly LogTimeseriesValueSchema[];
}
interface LogTimeseriesValueSchema {
	readonly key: string;
	readonly value: number;
}
interface LogTraceSchema {
	readonly spans?: readonly LogLogEntrySchema[];
	readonly truncated?: boolean;
}
interface LogMetricModelSchema {
	readonly name: string;
	readonly type: string;
	readonly labels?: readonly string[];
}
interface LogResourceFlowNodeSchema {
	readonly column: number;
	readonly kind: string;
	readonly key?: string;
}
interface LogResourceFlowLinkSchema {
	readonly source: number;
	readonly target: number;
	readonly value: number;
	readonly units: number;
	readonly amount?: number;
}
interface LogResourceFlowPivotSchema {
	readonly pivotType: string;
	readonly key: string;
	readonly units: number;
}
interface LogResourceFlowTriggerSchema {
	readonly key: string;
	readonly count: number;
}
interface LogInGameLogTagSchema {
	readonly key: string;
	readonly value: string;
}
interface LogModelRegistry {
	Namespace: LogNamespaceSchema;
	AccessLog: LogAccessLogSchema;
	AccessLogCount: LogAccessLogCountSchema;
	IssueStampSheetLog: LogIssueStampSheetLogSchema;
	IssueStampSheetLogCount: LogIssueStampSheetLogCountSchema;
	ExecuteStampSheetLog: LogExecuteStampSheetLogSchema;
	ExecuteStampSheetLogCount: LogExecuteStampSheetLogCountSchema;
	ExecuteStampTaskLog: LogExecuteStampTaskLogSchema;
	ExecuteStampTaskLogCount: LogExecuteStampTaskLogCountSchema;
	InGameLog: LogInGameLogSchema;
	AccessLogWithTelemetry: LogAccessLogWithTelemetrySchema;
	Insight: LogInsightSchema;
	FacetModel: LogFacetModelSchema;
	Dashboard: LogDashboardSchema;
	AggregationConfig: LogAggregationConfigSchema;
	Facet: LogFacetSchema;
	FacetValueCount: LogFacetValueCountSchema;
	Label: LogLabelSchema;
	LogEntry: LogLogEntrySchema;
	NumericRange: LogNumericRangeSchema;
	TimeseriesMetadata: LogTimeseriesMetadataSchema;
	TimeseriesPoint: LogTimeseriesPointSchema;
	TimeseriesValue: LogTimeseriesValueSchema;
	Trace: LogTraceSchema;
	MetricModel: LogMetricModelSchema;
	ResourceFlowNode: LogResourceFlowNodeSchema;
	ResourceFlowLink: LogResourceFlowLinkSchema;
	ResourceFlowPivot: LogResourceFlowPivotSchema;
	ResourceFlowTrigger: LogResourceFlowTriggerSchema;
	InGameLogTag: LogInGameLogTagSchema;
}
interface LoginRewardNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: LoginRewardTransactionSettingV2Schema;
	readonly receiveScript?: LoginRewardScriptSettingSchema;
	readonly logSetting?: LoginRewardLogSettingSchema;
}
interface LoginRewardBonusModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly mode: string;
	readonly periodEventId?: string;
	readonly resetHour?: number;
	readonly repeat?: string;
	readonly rewards?: readonly LoginRewardRewardSchema[];
	readonly missedReceiveRelief?: string;
	readonly missedReceiveReliefVerifyActions?: readonly TransactionVerifyActionSchema[];
	readonly missedReceiveReliefConsumeActions?: readonly TransactionConsumeActionSchema[];
}
interface LoginRewardRewardSchema {
	readonly acquireActions: readonly TransactionAcquireActionSchema[];
}
interface LoginRewardReceiveStatusSchema {
	readonly receiveStatusId: string;
	readonly bonusModelName: string;
	readonly userId: string;
	readonly receivedSteps?: readonly boolean[];
	readonly lastReceivedAt?: string;
	readonly receivable?: boolean;
	readonly nextReceivableAt?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface LoginRewardConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface LoginRewardAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface LoginRewardVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface LoginRewardConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface LoginRewardVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface LoginRewardConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface LoginRewardAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface LoginRewardTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface LoginRewardGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface LoginRewardLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface LoginRewardTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface LoginRewardTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface LoginRewardScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface LoginRewardModelRegistry {
	Namespace: LoginRewardNamespaceSchema;
	BonusModel: LoginRewardBonusModelSchema;
	Reward: LoginRewardRewardSchema;
	ReceiveStatus: LoginRewardReceiveStatusSchema;
	ConsumeAction: LoginRewardConsumeActionSchema;
	AcquireAction: LoginRewardAcquireActionSchema;
	VerifyAction: LoginRewardVerifyActionSchema;
	Config: LoginRewardConfigSchema;
	VerifyActionResult: LoginRewardVerifyActionResultSchema;
	ConsumeActionResult: LoginRewardConsumeActionResultSchema;
	AcquireActionResult: LoginRewardAcquireActionResultSchema;
	TransactionResult: LoginRewardTransactionResultSchema;
	GitHubCheckoutSetting: LoginRewardGitHubCheckoutSettingSchema;
	LogSetting: LoginRewardLogSettingSchema;
	TransactionSetting: LoginRewardTransactionSettingSchema;
	TransactionSettingV2: LoginRewardTransactionSettingV2Schema;
	ScriptSetting: LoginRewardScriptSettingSchema;
}
interface LotteryNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: LotteryTransactionSettingV2Schema;
	readonly lotteryTriggerScriptId?: string;
	readonly logSetting?: LotteryLogSettingSchema;
}
interface LotteryLotteryModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly mode: string;
	readonly method: string;
	readonly prizeTableName?: string;
	readonly choicePrizeTableScriptId?: string;
}
interface LotteryPrizeTableSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly prizes: readonly LotteryPrizeSchema[];
}
interface LotteryProbabilitySchema {
	readonly prize: LotteryDrawnPrizeSchema;
	readonly rate: number;
}
interface LotteryPrizeSchema {
	readonly prizeId?: string;
	readonly type: string;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly drawnLimit?: number;
	readonly limitFailOverPrizeId?: string;
	readonly prizeTableName?: string;
	readonly weight: number;
}
interface LotteryPrizeLimitSchema {
	readonly prizeId: string;
	readonly drawnCount: number;
}
interface LotteryDrawnPrizeSchema {
	readonly prizeId: string;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface LotteryBoxItemSchema {
	readonly prizeId: string;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly remaining: number;
	readonly initial: number;
}
interface LotteryBoxItemsSchema {
	readonly boxId: string;
	readonly prizeTableName: string;
	readonly userId: string;
	readonly items?: readonly LotteryBoxItemSchema[];
}
interface LotteryAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface LotteryConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface LotteryVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface LotteryConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface LotteryAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface LotteryTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface LotteryGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface LotteryLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface LotteryTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface LotteryTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface LotteryModelRegistry {
	Namespace: LotteryNamespaceSchema;
	LotteryModel: LotteryLotteryModelSchema;
	PrizeTable: LotteryPrizeTableSchema;
	Probability: LotteryProbabilitySchema;
	Prize: LotteryPrizeSchema;
	PrizeLimit: LotteryPrizeLimitSchema;
	DrawnPrize: LotteryDrawnPrizeSchema;
	BoxItem: LotteryBoxItemSchema;
	BoxItems: LotteryBoxItemsSchema;
	AcquireAction: LotteryAcquireActionSchema;
	Config: LotteryConfigSchema;
	VerifyActionResult: LotteryVerifyActionResultSchema;
	ConsumeActionResult: LotteryConsumeActionResultSchema;
	AcquireActionResult: LotteryAcquireActionResultSchema;
	TransactionResult: LotteryTransactionResultSchema;
	GitHubCheckoutSetting: LotteryGitHubCheckoutSettingSchema;
	LogSetting: LotteryLogSettingSchema;
	TransactionSetting: LotteryTransactionSettingSchema;
	TransactionSettingV2: LotteryTransactionSettingV2Schema;
}
interface MatchmakingNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: MatchmakingTransactionSettingV2Schema;
	readonly enableRating?: boolean;
	readonly enableDisconnectDetection?: string;
	readonly disconnectDetectionTimeoutSeconds?: number;
	readonly createGatheringTriggerType?: string;
	readonly createGatheringTriggerRealtimeNamespaceId?: string;
	readonly createGatheringTriggerScriptId?: string;
	readonly completeMatchmakingTriggerType?: string;
	readonly completeMatchmakingTriggerRealtimeNamespaceId?: string;
	readonly completeMatchmakingTriggerScriptId?: string;
	readonly enableCollaborateSeasonRating?: string;
	readonly collaborateSeasonRatingNamespaceId?: string;
	readonly collaborateSeasonRatingTtl?: number;
	readonly enableCollaborateChat?: string;
	readonly collaborateChatNamespaceId?: string;
	readonly changeRatingScript?: MatchmakingScriptSettingSchema;
	readonly joinNotification?: MatchmakingNotificationSettingSchema;
	readonly leaveNotification?: MatchmakingNotificationSettingSchema;
	readonly completeNotification?: MatchmakingNotificationSettingSchema;
	readonly changeRatingNotification?: MatchmakingNotificationSettingSchema;
	readonly logSetting?: MatchmakingLogSettingSchema;
}
interface MatchmakingGatheringSchema {
	readonly name?: string;
	readonly attributeRanges?: readonly MatchmakingAttributeRangeSchema[];
	readonly capacityOfRoles?: readonly MatchmakingCapacityOfRoleSchema[];
	readonly allowUserIds?: readonly string[];
	readonly metadata?: string;
	readonly expiresAt?: string;
}
interface MatchmakingRatingModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly initialValue?: number;
	readonly volatility?: number;
}
interface MatchmakingSeasonModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly maximumParticipants: number;
	readonly experienceModelId?: string;
	readonly challengePeriodEventId: string;
}
interface MatchmakingSeasonGatheringSchema {
	readonly seasonName: string;
	readonly season: number;
	readonly tier: number;
	readonly name?: string;
	readonly participants?: readonly string[];
}
interface MatchmakingJoinedSeasonGatheringSchema {
	readonly joinedSeasonGatheringId: string;
	readonly userId: string;
	readonly seasonName: string;
	readonly season: number;
	readonly tier: number;
	readonly seasonGatheringName: string;
	readonly createdAt?: string;
}
interface MatchmakingScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface MatchmakingNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly MatchmakingMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface MatchmakingMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface MatchmakingLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface MatchmakingTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface MatchmakingTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface MatchmakingGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface MatchmakingAttributeRangeSchema {
	readonly name: string;
	readonly min?: number;
	readonly max?: number;
}
interface MatchmakingCapacityOfRoleSchema {
	readonly roleName?: string;
	readonly roleAliases?: readonly string[];
	readonly capacity: number;
	readonly participants?: readonly MatchmakingPlayerSchema[];
}
interface MatchmakingAttributeSchema {
	readonly name: string;
	readonly value?: number;
}
interface MatchmakingPlayerSchema {
	readonly userId: string;
	readonly attributes?: readonly MatchmakingAttributeSchema[];
	readonly roleName?: string;
	readonly denyUserIds?: readonly string[];
}
interface MatchmakingRatingSchema {
	readonly ratingId: string;
	readonly name: string;
	readonly userId: string;
	readonly rateValue?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface MatchmakingGameResultSchema {
	readonly rank?: number;
	readonly userId: string;
}
interface MatchmakingBallotSchema {
	readonly userId: string;
	readonly ratingName: string;
	readonly gatheringName: string;
	readonly numberOfPlayer: number;
}
interface MatchmakingSignedBallotSchema {
	readonly body: string;
	readonly signature: string;
}
interface MatchmakingWrittenBallotSchema {
	readonly ballot: MatchmakingBallotSchema;
	readonly gameResults?: readonly MatchmakingGameResultSchema[];
}
interface MatchmakingVoteSchema {
	readonly ratingName: string;
	readonly gatheringName?: string;
	readonly writtenBallots?: readonly MatchmakingWrittenBallotSchema[];
}
interface MatchmakingTimeSpanSchema {
	readonly days?: number;
	readonly hours?: number;
	readonly minutes?: number;
}
interface MatchmakingModelRegistry {
	Namespace: MatchmakingNamespaceSchema;
	Gathering: MatchmakingGatheringSchema;
	RatingModel: MatchmakingRatingModelSchema;
	SeasonModel: MatchmakingSeasonModelSchema;
	SeasonGathering: MatchmakingSeasonGatheringSchema;
	JoinedSeasonGathering: MatchmakingJoinedSeasonGatheringSchema;
	ScriptSetting: MatchmakingScriptSettingSchema;
	NotificationSetting: MatchmakingNotificationSettingSchema;
	MobileNotificationMessage: MatchmakingMobileNotificationMessageSchema;
	LogSetting: MatchmakingLogSettingSchema;
	TransactionSetting: MatchmakingTransactionSettingSchema;
	TransactionSettingV2: MatchmakingTransactionSettingV2Schema;
	GitHubCheckoutSetting: MatchmakingGitHubCheckoutSettingSchema;
	AttributeRange: MatchmakingAttributeRangeSchema;
	CapacityOfRole: MatchmakingCapacityOfRoleSchema;
	Attribute: MatchmakingAttributeSchema;
	Player: MatchmakingPlayerSchema;
	Rating: MatchmakingRatingSchema;
	GameResult: MatchmakingGameResultSchema;
	Ballot: MatchmakingBallotSchema;
	SignedBallot: MatchmakingSignedBallotSchema;
	WrittenBallot: MatchmakingWrittenBallotSchema;
	Vote: MatchmakingVoteSchema;
	TimeSpan: MatchmakingTimeSpanSchema;
}
interface MissionCompleteSchema {
	readonly completeId: string;
	readonly userId: string;
	readonly missionGroupName: string;
	readonly completedMissionTaskNames?: readonly string[];
	readonly receivedMissionTaskNames?: readonly string[];
	readonly nextResetAt?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface MissionNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly MissionMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface MissionMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface MissionCounterScopeModelSchema {
	readonly scopeType?: string;
	readonly resetType?: string;
	readonly resetDayOfMonth?: number;
	readonly resetDayOfWeek?: string;
	readonly resetHour?: number;
	readonly conditionName?: string;
	readonly condition?: TransactionVerifyActionSchema;
	readonly anchorTimestamp?: string;
	readonly days?: number;
}
interface MissionNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: MissionTransactionSettingV2Schema;
	readonly missionCompleteScript?: MissionScriptSettingSchema;
	readonly counterIncrementScript?: MissionScriptSettingSchema;
	readonly receiveRewardsScript?: MissionScriptSettingSchema;
	readonly completeNotification: MissionNotificationSettingSchema;
	readonly logSetting?: MissionLogSettingSchema;
}
interface MissionCounterSchema {
	readonly counterId: string;
	readonly userId: string;
	readonly name: string;
	readonly values?: readonly MissionScopedValueSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface MissionCounterModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly scopes?: readonly MissionCounterScopeModelSchema[];
	readonly challengePeriodEventId?: string;
}
interface MissionMissionGroupModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly tasks?: readonly MissionMissionTaskModelSchema[];
	readonly resetType?: string;
	readonly resetDayOfMonth?: number;
	readonly resetDayOfWeek?: string;
	readonly resetHour?: number;
	readonly completeNotificationNamespaceId?: string;
	readonly anchorTimestamp?: string;
	readonly days?: number;
}
interface MissionMissionTaskModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly verifyCompleteType?: string;
	readonly targetCounter?: MissionTargetCounterModelSchema;
	readonly verifyCompleteConsumeActions?: readonly TransactionVerifyActionSchema[];
	readonly completeAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly challengePeriodEventId?: string;
	readonly premiseMissionTaskName?: string;
}
interface MissionScopedValueSchema {
	readonly scopeType?: string;
	readonly resetType?: string;
	readonly conditionName?: string;
	readonly value?: number;
}
interface MissionCompletedMissionTaskSchema {
	readonly missionGroupName: string;
	readonly missionTaskName: string;
}
interface MissionTargetCounterModelSchema {
	readonly counterName: string;
	readonly scopeType?: string;
	readonly resetType?: string;
	readonly conditionName?: string;
	readonly value: number;
}
interface MissionAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface MissionConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface MissionVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface MissionConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface MissionVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface MissionConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface MissionAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface MissionTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface MissionLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface MissionGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface MissionScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface MissionTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface MissionTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface MissionModelRegistry {
	Complete: MissionCompleteSchema;
	NotificationSetting: MissionNotificationSettingSchema;
	MobileNotificationMessage: MissionMobileNotificationMessageSchema;
	CounterScopeModel: MissionCounterScopeModelSchema;
	Namespace: MissionNamespaceSchema;
	Counter: MissionCounterSchema;
	CounterModel: MissionCounterModelSchema;
	MissionGroupModel: MissionMissionGroupModelSchema;
	MissionTaskModel: MissionMissionTaskModelSchema;
	ScopedValue: MissionScopedValueSchema;
	CompletedMissionTask: MissionCompletedMissionTaskSchema;
	TargetCounterModel: MissionTargetCounterModelSchema;
	AcquireAction: MissionAcquireActionSchema;
	ConsumeAction: MissionConsumeActionSchema;
	VerifyAction: MissionVerifyActionSchema;
	Config: MissionConfigSchema;
	VerifyActionResult: MissionVerifyActionResultSchema;
	ConsumeActionResult: MissionConsumeActionResultSchema;
	AcquireActionResult: MissionAcquireActionResultSchema;
	TransactionResult: MissionTransactionResultSchema;
	LogSetting: MissionLogSettingSchema;
	GitHubCheckoutSetting: MissionGitHubCheckoutSettingSchema;
	ScriptSetting: MissionScriptSettingSchema;
	TransactionSetting: MissionTransactionSettingSchema;
	TransactionSettingV2: MissionTransactionSettingV2Schema;
}
interface Money2NamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: Money2TransactionSettingV2Schema;
	readonly currencyUsagePriority: string;
	readonly sharedFreeCurrency: boolean;
	readonly platformSetting: Money2PlatformSettingSchema;
	readonly depositBalanceScript?: Money2ScriptSettingSchema;
	readonly withdrawBalanceScript?: Money2ScriptSettingSchema;
	readonly verifyReceiptScript?: Money2ScriptSettingSchema;
	readonly subscribeScript?: string;
	readonly renewScript?: string;
	readonly unsubscribeScript?: string;
	readonly takeOverScript?: Money2ScriptSettingSchema;
	readonly changeSubscriptionStatusNotification?: Money2NotificationSettingSchema;
	readonly logSetting?: Money2LogSettingSchema;
}
interface Money2WalletSchema {
	readonly walletId: string;
	readonly userId: string;
	readonly slot: number;
	readonly summary: Money2WalletSummarySchema;
	readonly depositTransactions?: readonly Money2DepositTransactionSchema[];
	readonly sharedFreeCurrency: boolean;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Money2SubscribeTransactionSchema {
	readonly contentName: string;
	readonly transactionId: string;
	readonly store: string;
	readonly userId?: string;
	readonly statusDetail: string;
	readonly expiresAt: string;
	readonly lastAllocatedAt?: string;
	readonly lastTakeOverAt?: string;
}
interface Money2SubscriptionStatusSchema {
	readonly userId?: string;
	readonly contentName: string;
	readonly status: string;
	readonly expiresAt: string;
	readonly detail?: readonly Money2SubscribeTransactionSchema[];
}
interface Money2StoreContentModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly appleAppStore?: Money2AppleAppStoreContentSchema;
	readonly googlePlay?: Money2GooglePlayContentSchema;
}
interface Money2StoreSubscriptionContentModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly scheduleNamespaceId: string;
	readonly triggerName: string;
	readonly triggerExtendMode?: string;
	readonly rollupHour?: number;
	readonly triggerStartMode?: string;
	readonly reallocateSpanDays?: number;
	readonly appleAppStore?: Money2AppleAppStoreSubscriptionContentSchema;
	readonly googlePlay?: Money2GooglePlaySubscriptionContentSchema;
}
interface Money2ReceiptSchema {
	readonly Store: string;
	readonly TransactionID: string;
	readonly Payload: string;
}
interface Money2PlatformSettingSchema {
	readonly appleAppStore?: Money2AppleAppStoreSettingSchema;
	readonly googlePlay?: Money2GooglePlaySettingSchema;
	readonly fake?: Money2FakeSettingSchema;
}
interface Money2AppleAppStoreSettingSchema {
	readonly bundleId?: string;
	readonly sharedSecretKey?: string;
	readonly issuerId?: string;
	readonly keyId?: string;
	readonly privateKeyPem?: string;
}
interface Money2GooglePlaySettingSchema {
	readonly packageName?: string;
	readonly publicKey?: string;
}
interface Money2FakeSettingSchema {
	readonly acceptFakeReceipt?: string;
}
interface Money2WalletSummarySchema {
	readonly paid?: number;
	readonly free?: number;
	readonly total?: number;
}
interface Money2DepositTransactionSchema {
	readonly price: number;
	readonly currency?: string;
	readonly count: number;
}
interface Money2VerifyReceiptEventSchema {
	readonly contentName: string;
	readonly platform: string;
	readonly appleAppStoreVerifyReceiptEvent?: Money2AppleAppStoreVerifyReceiptEventSchema;
	readonly googlePlayVerifyReceiptEvent?: Money2GooglePlayVerifyReceiptEventSchema;
}
interface Money2DepositEventSchema {
	readonly slot: number;
	readonly depositTransactions?: readonly Money2DepositTransactionSchema[];
	readonly status: Money2WalletSummarySchema;
}
interface Money2WithdrawEventSchema {
	readonly slot: number;
	readonly withdrawDetails?: readonly Money2DepositTransactionSchema[];
	readonly status: Money2WalletSummarySchema;
}
interface Money2RefundEventSchema {
	readonly contentName: string;
	readonly platform: string;
	readonly appleAppStoreRefundEvent?: Money2AppleAppStoreVerifyReceiptEventSchema;
	readonly googlePlayRefundEvent?: Money2GooglePlayVerifyReceiptEventSchema;
}
interface Money2AppleAppStoreVerifyReceiptEventSchema {
	readonly environment: string;
}
interface Money2GooglePlayVerifyReceiptEventSchema {
	readonly purchaseToken?: string;
}
interface Money2AppleAppStoreContentSchema {
	readonly productId?: string;
}
interface Money2GooglePlayContentSchema {
	readonly productId?: string;
}
interface Money2AppleAppStoreSubscriptionContentSchema {
	readonly subscriptionGroupIdentifier?: string;
}
interface Money2GooglePlaySubscriptionContentSchema {
	readonly productId?: string;
}
interface Money2GooglePlayRealtimeNotificationMessageSchema {
	readonly data: string;
	readonly messageId: string;
	readonly publishTime: string;
}
interface Money2GitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface Money2ScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface Money2NotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly Money2MobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface Money2MobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface Money2LogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface Money2TransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface Money2TransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface Money2AcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface Money2ModelRegistry {
	Namespace: Money2NamespaceSchema;
	Wallet: Money2WalletSchema;
	SubscribeTransaction: Money2SubscribeTransactionSchema;
	SubscriptionStatus: Money2SubscriptionStatusSchema;
	StoreContentModel: Money2StoreContentModelSchema;
	StoreSubscriptionContentModel: Money2StoreSubscriptionContentModelSchema;
	Receipt: Money2ReceiptSchema;
	PlatformSetting: Money2PlatformSettingSchema;
	AppleAppStoreSetting: Money2AppleAppStoreSettingSchema;
	GooglePlaySetting: Money2GooglePlaySettingSchema;
	FakeSetting: Money2FakeSettingSchema;
	WalletSummary: Money2WalletSummarySchema;
	DepositTransaction: Money2DepositTransactionSchema;
	VerifyReceiptEvent: Money2VerifyReceiptEventSchema;
	DepositEvent: Money2DepositEventSchema;
	WithdrawEvent: Money2WithdrawEventSchema;
	RefundEvent: Money2RefundEventSchema;
	AppleAppStoreVerifyReceiptEvent: Money2AppleAppStoreVerifyReceiptEventSchema;
	GooglePlayVerifyReceiptEvent: Money2GooglePlayVerifyReceiptEventSchema;
	AppleAppStoreContent: Money2AppleAppStoreContentSchema;
	GooglePlayContent: Money2GooglePlayContentSchema;
	AppleAppStoreSubscriptionContent: Money2AppleAppStoreSubscriptionContentSchema;
	GooglePlaySubscriptionContent: Money2GooglePlaySubscriptionContentSchema;
	GooglePlayRealtimeNotificationMessage: Money2GooglePlayRealtimeNotificationMessageSchema;
	GitHubCheckoutSetting: Money2GitHubCheckoutSettingSchema;
	ScriptSetting: Money2ScriptSettingSchema;
	NotificationSetting: Money2NotificationSettingSchema;
	MobileNotificationMessage: Money2MobileNotificationMessageSchema;
	LogSetting: Money2LogSettingSchema;
	TransactionSetting: Money2TransactionSettingSchema;
	TransactionSettingV2: Money2TransactionSettingV2Schema;
	AcquireAction: Money2AcquireActionSchema;
}
interface NewsNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly logSetting?: NewsLogSettingSchema;
}
interface NewsProgressSchema {
	readonly uploadToken: string;
	readonly generated: number;
	readonly patternCount: number;
}
interface NewsOutputSchema {
	readonly text: string;
}
interface NewsViewSchema {
	readonly contents?: readonly NewsContentSchema[];
	readonly removeContents?: readonly NewsContentSchema[];
}
interface NewsContentSchema {
	readonly section: string;
	readonly content: string;
	readonly frontMatter: string;
}
interface NewsNewsSchema {
	readonly section: string;
	readonly content: string;
	readonly title: string;
	readonly scheduleEventId?: string;
	readonly timestamp: string;
	readonly frontMatter: string;
}
interface NewsSetCookieRequestEntrySchema {
	readonly key: string;
	readonly value: string;
}
interface NewsLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface NewsGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface NewsModelRegistry {
	Namespace: NewsNamespaceSchema;
	Progress: NewsProgressSchema;
	Output: NewsOutputSchema;
	View: NewsViewSchema;
	Content: NewsContentSchema;
	News: NewsNewsSchema;
	SetCookieRequestEntry: NewsSetCookieRequestEntrySchema;
	LogSetting: NewsLogSettingSchema;
	GitHubCheckoutSetting: NewsGitHubCheckoutSettingSchema;
}
interface QuestNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: QuestTransactionSettingV2Schema;
	readonly startQuestScript?: QuestScriptSettingSchema;
	readonly completeQuestScript?: QuestScriptSettingSchema;
	readonly failedQuestScript?: QuestScriptSettingSchema;
	readonly logSetting?: QuestLogSettingSchema;
}
interface QuestContentsSchema {
	readonly metadata?: string;
	readonly completeAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly weight?: number;
}
interface QuestRewardSchema {
	readonly action: string;
	readonly request: string;
	readonly itemId: string;
	readonly value: number;
}
interface QuestProgressSchema {
	readonly progressId: string;
	readonly userId: string;
	readonly transactionId?: string;
	readonly questModelId: string;
	readonly randomSeed: number;
	readonly rewards?: readonly QuestRewardSchema[];
	readonly failedRewards?: readonly QuestRewardSchema[];
	readonly metadata?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface QuestCompletedQuestListSchema {
	readonly completedQuestListId: string;
	readonly userId: string;
	readonly questGroupName: string;
	readonly completeQuestNames?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface QuestQuestGroupModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly quests?: readonly QuestQuestModelSchema[];
	readonly challengePeriodEventId?: string;
}
interface QuestQuestModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly contents?: readonly QuestContentsSchema[];
	readonly challengePeriodEventId?: string;
	readonly firstCompleteAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly failedAcquireActionsMode?: string;
	readonly failedAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly premiseQuestNames?: readonly string[];
}
interface QuestAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface QuestConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface QuestVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface QuestConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface QuestVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface QuestConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface QuestAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface QuestTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface QuestGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface QuestScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface QuestLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface QuestTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface QuestTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface QuestModelRegistry {
	Namespace: QuestNamespaceSchema;
	Contents: QuestContentsSchema;
	Reward: QuestRewardSchema;
	Progress: QuestProgressSchema;
	CompletedQuestList: QuestCompletedQuestListSchema;
	QuestGroupModel: QuestQuestGroupModelSchema;
	QuestModel: QuestQuestModelSchema;
	AcquireAction: QuestAcquireActionSchema;
	ConsumeAction: QuestConsumeActionSchema;
	VerifyAction: QuestVerifyActionSchema;
	Config: QuestConfigSchema;
	VerifyActionResult: QuestVerifyActionResultSchema;
	ConsumeActionResult: QuestConsumeActionResultSchema;
	AcquireActionResult: QuestAcquireActionResultSchema;
	TransactionResult: QuestTransactionResultSchema;
	GitHubCheckoutSetting: QuestGitHubCheckoutSettingSchema;
	ScriptSetting: QuestScriptSettingSchema;
	LogSetting: QuestLogSettingSchema;
	TransactionSetting: QuestTransactionSettingSchema;
	TransactionSettingV2: QuestTransactionSettingV2Schema;
}
interface Ranking2NamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: Ranking2TransactionSettingV2Schema;
	readonly putGlobalRankingScoreScript?: Ranking2ScriptSettingSchema;
	readonly putClusterRankingScoreScript?: Ranking2ScriptSettingSchema;
	readonly putSubscribeRankingScoreScript?: Ranking2ScriptSettingSchema;
	readonly logSetting?: Ranking2LogSettingSchema;
}
interface Ranking2IgnoreUserSchema {
	readonly userId: string;
}
interface Ranking2RankingResetSchema {
	readonly rankingType: string;
	readonly rankingName: string;
	readonly season: number;
	readonly resetAt: string;
}
interface Ranking2GlobalRankingModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly minimumValue?: number;
	readonly maximumValue?: number;
	readonly sum?: boolean;
	readonly orderDirection: string;
	readonly entryPeriodEventId?: string;
	readonly rankingRewards?: readonly Ranking2RankingRewardSchema[];
	readonly accessPeriodEventId?: string;
	readonly rewardCalculationIndex?: string;
}
interface Ranking2GlobalRankingScoreSchema {
	readonly globalRankingScoreId: string;
	readonly rankingName: string;
	readonly userId: string;
	readonly season: number;
	readonly score: number;
	readonly metadata?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Ranking2GlobalRankingReceivedRewardSchema {
	readonly globalRankingReceivedRewardId: string;
	readonly rankingName: string;
	readonly userId: string;
	readonly season: number;
	readonly receivedAt?: string;
	readonly revision?: number;
}
interface Ranking2GlobalRankingDataSchema {
	readonly rankingName: string;
	readonly season: number;
	readonly userId: string;
	readonly index?: number;
	readonly rank?: number;
	readonly score: number;
	readonly metadata?: string;
	readonly invertUpdatedAt: number;
}
interface Ranking2ClusterRankingModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly clusterType: string;
	readonly minimumValue?: number;
	readonly maximumValue?: number;
	readonly sum?: boolean;
	readonly orderDirection: string;
	readonly entryPeriodEventId?: string;
	readonly rankingRewards?: readonly Ranking2RankingRewardSchema[];
	readonly accessPeriodEventId?: string;
	readonly rewardCalculationIndex?: string;
}
interface Ranking2ClusterRankingScoreSchema {
	readonly clusterRankingScoreId: string;
	readonly rankingName: string;
	readonly clusterName: string;
	readonly season: number;
	readonly userId: string;
	readonly score: number;
	readonly metadata?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Ranking2ClusterRankingReceivedRewardSchema {
	readonly clusterRankingReceivedRewardId: string;
	readonly rankingName: string;
	readonly clusterName: string;
	readonly season: number;
	readonly userId: string;
	readonly receivedAt?: string;
	readonly revision?: number;
}
interface Ranking2ClusterRankingDataSchema {
	readonly rankingName: string;
	readonly clusterName: string;
	readonly season: number;
	readonly userId: string;
	readonly index?: number;
	readonly rank?: number;
	readonly score: number;
	readonly metadata?: string;
	readonly invertUpdatedAt: number;
}
interface Ranking2SubscribeRankingModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly minimumValue?: number;
	readonly maximumValue?: number;
	readonly sum?: boolean;
	readonly orderDirection: string;
	readonly entryPeriodEventId?: string;
	readonly accessPeriodEventId?: string;
}
interface Ranking2SubscribeSchema {
	readonly subscribeId: string;
	readonly rankingName: string;
	readonly userId: string;
	readonly targetUserIds?: readonly string[];
	readonly fromUserIds?: readonly string[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Ranking2SubscribeRankingScoreSchema {
	readonly subscribeRankingScoreId: string;
	readonly rankingName: string;
	readonly season: number;
	readonly userId: string;
	readonly score: number;
	readonly metadata?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Ranking2SubscribeRankingDataSchema {
	readonly subscribeRankingDataId: string;
	readonly rankingName: string;
	readonly season: number;
	readonly userId: string;
	readonly index?: number;
	readonly rank?: number;
	readonly scorerUserId: string;
	readonly score: number;
	readonly metadata?: string;
	readonly invertUpdatedAt: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface Ranking2SubscribeUserSchema {
	readonly rankingName: string;
	readonly userId: string;
	readonly targetUserId: string;
}
interface Ranking2RankingRewardSchema {
	readonly thresholdRank: number;
	readonly metadata?: string;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface Ranking2VerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface Ranking2ConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface Ranking2AcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface Ranking2TransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface Ranking2TransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface Ranking2TransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface Ranking2ScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface Ranking2LogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface Ranking2GitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface Ranking2AcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface Ranking2ConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface Ranking2ModelRegistry {
	Namespace: Ranking2NamespaceSchema;
	IgnoreUser: Ranking2IgnoreUserSchema;
	RankingReset: Ranking2RankingResetSchema;
	GlobalRankingModel: Ranking2GlobalRankingModelSchema;
	GlobalRankingScore: Ranking2GlobalRankingScoreSchema;
	GlobalRankingReceivedReward: Ranking2GlobalRankingReceivedRewardSchema;
	GlobalRankingData: Ranking2GlobalRankingDataSchema;
	ClusterRankingModel: Ranking2ClusterRankingModelSchema;
	ClusterRankingScore: Ranking2ClusterRankingScoreSchema;
	ClusterRankingReceivedReward: Ranking2ClusterRankingReceivedRewardSchema;
	ClusterRankingData: Ranking2ClusterRankingDataSchema;
	SubscribeRankingModel: Ranking2SubscribeRankingModelSchema;
	Subscribe: Ranking2SubscribeSchema;
	SubscribeRankingScore: Ranking2SubscribeRankingScoreSchema;
	SubscribeRankingData: Ranking2SubscribeRankingDataSchema;
	SubscribeUser: Ranking2SubscribeUserSchema;
	RankingReward: Ranking2RankingRewardSchema;
	VerifyActionResult: Ranking2VerifyActionResultSchema;
	ConsumeActionResult: Ranking2ConsumeActionResultSchema;
	AcquireActionResult: Ranking2AcquireActionResultSchema;
	TransactionResult: Ranking2TransactionResultSchema;
	TransactionSetting: Ranking2TransactionSettingSchema;
	TransactionSettingV2: Ranking2TransactionSettingV2Schema;
	ScriptSetting: Ranking2ScriptSettingSchema;
	LogSetting: Ranking2LogSettingSchema;
	GitHubCheckoutSetting: Ranking2GitHubCheckoutSettingSchema;
	AcquireAction: Ranking2AcquireActionSchema;
	Config: Ranking2ConfigSchema;
}
interface RealtimeNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: RealtimeTransactionSettingV2Schema;
	readonly serverType: string;
	readonly serverSpec: string;
	readonly syncSetting?: RealtimeSyncSettingSchema;
	readonly stateMachineSetting?: RealtimeStateMachineSettingSchema;
	readonly participantSetting?: RealtimeParticipantSettingSchema;
	readonly createNotification?: RealtimeNotificationSettingSchema;
	readonly logSetting?: RealtimeLogSettingSchema;
}
interface RealtimeRoomSchema {
	readonly name: string;
	readonly ipAddress?: string;
	readonly hostName?: string;
	readonly port?: number;
	readonly encryptionKey?: string;
	readonly notificationUserIds?: readonly string[];
}
interface RealtimeNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly RealtimeMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface RealtimeMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface RealtimeLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface RealtimeTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface RealtimeTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface RealtimeSyncSettingSchema {
	readonly objectCatalog?: string;
}
interface RealtimeStateMachineSettingSchema {
	readonly namespaceId: string;
	readonly version?: number;
}
interface RealtimeParticipantSettingSchema {
	readonly userId: string;
	readonly scriptId: string;
}
interface RealtimeModelRegistry {
	Namespace: RealtimeNamespaceSchema;
	Room: RealtimeRoomSchema;
	NotificationSetting: RealtimeNotificationSettingSchema;
	MobileNotificationMessage: RealtimeMobileNotificationMessageSchema;
	LogSetting: RealtimeLogSettingSchema;
	TransactionSetting: RealtimeTransactionSettingSchema;
	TransactionSettingV2: RealtimeTransactionSettingV2Schema;
	SyncSetting: RealtimeSyncSettingSchema;
	StateMachineSetting: RealtimeStateMachineSettingSchema;
	ParticipantSetting: RealtimeParticipantSettingSchema;
}
interface ScheduleNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: ScheduleTransactionSettingV2Schema;
	readonly logSetting?: ScheduleLogSettingSchema;
}
interface ScheduleTriggerSchema {
	readonly triggerId: string;
	readonly name: string;
	readonly userId: string;
	readonly triggeredAt?: string;
	readonly expiresAt: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface ScheduleEventSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly scheduleType: string;
	readonly absoluteBegin?: string;
	readonly absoluteEnd?: string;
	readonly relativeTriggerName?: string;
	readonly repeatSetting: ScheduleRepeatSettingSchema;
}
interface ScheduleRepeatSettingSchema {
	readonly repeatType?: string;
	readonly beginDayOfMonth?: number;
	readonly endDayOfMonth?: number;
	readonly beginDayOfWeek?: string;
	readonly endDayOfWeek?: string;
	readonly beginHour?: number;
	readonly endHour?: number;
	readonly anchorTimestamp?: string;
	readonly activeDays?: number;
	readonly inactiveDays?: number;
}
interface ScheduleRepeatScheduleSchema {
	readonly repeatCount: number;
	readonly currentRepeatStartAt?: string;
	readonly currentRepeatEndAt?: string;
	readonly lastRepeatEndAt?: string;
	readonly nextRepeatStartAt?: string;
}
interface ScheduleGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ScheduleLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ScheduleTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ScheduleTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ScheduleAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ScheduleModelRegistry {
	Namespace: ScheduleNamespaceSchema;
	Trigger: ScheduleTriggerSchema;
	Event: ScheduleEventSchema;
	RepeatSetting: ScheduleRepeatSettingSchema;
	RepeatSchedule: ScheduleRepeatScheduleSchema;
	GitHubCheckoutSetting: ScheduleGitHubCheckoutSettingSchema;
	LogSetting: ScheduleLogSettingSchema;
	TransactionSetting: ScheduleTransactionSettingSchema;
	TransactionSettingV2: ScheduleTransactionSettingV2Schema;
	AcquireAction: ScheduleAcquireActionSchema;
}
interface ScriptNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: ScriptTransactionSettingV2Schema;
	readonly logSetting?: ScriptLogSettingSchema;
}
interface ScriptScriptSchema {
	readonly name: string;
	readonly description?: string;
	readonly script: string;
	readonly disableStringNumberToNumber?: boolean;
}
interface ScriptRandomStatusSchema {
	readonly seed: number;
	readonly used?: readonly ScriptRandomUsedSchema[];
}
interface ScriptRandomUsedSchema {
	readonly category: number;
	readonly used: number;
}
interface ScriptAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ScriptConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ScriptVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ScriptTransactionSchema {
	readonly transactionId?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface ScriptVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface ScriptConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface ScriptAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface ScriptTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface ScriptTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ScriptTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ScriptGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ScriptLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ScriptModelRegistry {
	Namespace: ScriptNamespaceSchema;
	Script: ScriptScriptSchema;
	RandomStatus: ScriptRandomStatusSchema;
	RandomUsed: ScriptRandomUsedSchema;
	AcquireAction: ScriptAcquireActionSchema;
	ConsumeAction: ScriptConsumeActionSchema;
	VerifyAction: ScriptVerifyActionSchema;
	Transaction: ScriptTransactionSchema;
	VerifyActionResult: ScriptVerifyActionResultSchema;
	ConsumeActionResult: ScriptConsumeActionResultSchema;
	AcquireActionResult: ScriptAcquireActionResultSchema;
	TransactionResult: ScriptTransactionResultSchema;
	TransactionSetting: ScriptTransactionSettingSchema;
	TransactionSettingV2: ScriptTransactionSettingV2Schema;
	GitHubCheckoutSetting: ScriptGitHubCheckoutSettingSchema;
	LogSetting: ScriptLogSettingSchema;
}
interface SeasonRatingNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: SeasonRatingTransactionSettingV2Schema;
	readonly changeRatingNotification?: SeasonRatingNotificationSettingSchema;
	readonly logSetting?: SeasonRatingLogSettingSchema;
}
interface SeasonRatingMatchSessionSchema {
	readonly name?: string;
}
interface SeasonRatingSeasonModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly tiers: readonly SeasonRatingTierModelSchema[];
	readonly experienceModelId: string;
	readonly challengePeriodEventId?: string;
}
interface SeasonRatingTierModelSchema {
	readonly metadata?: string;
	readonly raiseRankBonus: number;
	readonly entryFee: number;
	readonly minimumChangePoint: number;
	readonly maximumChangePoint: number;
	readonly rewardAcquireActions?: readonly TransactionAcquireActionSchema[];
}
interface SeasonRatingVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface SeasonRatingConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface SeasonRatingAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface SeasonRatingTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface SeasonRatingTransactionSettingSchema {
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface SeasonRatingTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface SeasonRatingScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface SeasonRatingNotificationSettingSchema {
	readonly gatewayNamespaceId?: string;
	readonly enableTransferMobileNotification?: boolean;
	readonly sound?: string;
	readonly mobileNotificationMessages?: readonly SeasonRatingMobileNotificationMessageSchema[];
	readonly enable?: string;
}
interface SeasonRatingMobileNotificationMessageSchema {
	readonly locale?: string;
	readonly title?: string;
	readonly message?: string;
}
interface SeasonRatingLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface SeasonRatingGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface SeasonRatingGameResultSchema {
	readonly rank: number;
	readonly userId: string;
}
interface SeasonRatingBallotSchema {
	readonly userId: string;
	readonly seasonName: string;
	readonly sessionName: string;
	readonly numberOfPlayer: number;
}
interface SeasonRatingSignedBallotSchema {
	readonly body: string;
	readonly signature: string;
}
interface SeasonRatingWrittenBallotSchema {
	readonly ballot: SeasonRatingBallotSchema;
	readonly gameResults?: readonly SeasonRatingGameResultSchema[];
}
interface SeasonRatingVoteSchema {
	readonly seasonName: string;
	readonly sessionName: string;
	readonly writtenBallots?: readonly SeasonRatingWrittenBallotSchema[];
}
interface SeasonRatingParticipationSchema {
	readonly participationId: string;
	readonly seasonName: string;
	readonly userId: string;
	readonly createdAt?: string;
	readonly revision?: number;
}
interface SeasonRatingReceivedSeasonRewardSchema {
	readonly receivedSeasonRewardId: string;
	readonly seasonName: string;
	readonly userId: string;
	readonly receivedAt?: string;
	readonly revision?: number;
}
interface SeasonRatingAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface SeasonRatingConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface SeasonRatingModelRegistry {
	Namespace: SeasonRatingNamespaceSchema;
	MatchSession: SeasonRatingMatchSessionSchema;
	SeasonModel: SeasonRatingSeasonModelSchema;
	TierModel: SeasonRatingTierModelSchema;
	VerifyActionResult: SeasonRatingVerifyActionResultSchema;
	ConsumeActionResult: SeasonRatingConsumeActionResultSchema;
	AcquireActionResult: SeasonRatingAcquireActionResultSchema;
	TransactionResult: SeasonRatingTransactionResultSchema;
	TransactionSetting: SeasonRatingTransactionSettingSchema;
	TransactionSettingV2: SeasonRatingTransactionSettingV2Schema;
	ScriptSetting: SeasonRatingScriptSettingSchema;
	NotificationSetting: SeasonRatingNotificationSettingSchema;
	MobileNotificationMessage: SeasonRatingMobileNotificationMessageSchema;
	LogSetting: SeasonRatingLogSettingSchema;
	GitHubCheckoutSetting: SeasonRatingGitHubCheckoutSettingSchema;
	GameResult: SeasonRatingGameResultSchema;
	Ballot: SeasonRatingBallotSchema;
	SignedBallot: SeasonRatingSignedBallotSchema;
	WrittenBallot: SeasonRatingWrittenBallotSchema;
	Vote: SeasonRatingVoteSchema;
	Participation: SeasonRatingParticipationSchema;
	ReceivedSeasonReward: SeasonRatingReceivedSeasonRewardSchema;
	AcquireAction: SeasonRatingAcquireActionSchema;
	Config: SeasonRatingConfigSchema;
}
interface SerialKeyNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly lockoutSetting?: SerialKeyLockoutSettingSchema;
	readonly transactionSettingV2?: SerialKeyTransactionSettingV2Schema;
	readonly logSetting?: SerialKeyLogSettingSchema;
}
interface SerialKeyIssueJobSchema {
	readonly name?: string;
	readonly metadata?: string;
	readonly issuedCount?: number;
	readonly issueRequestCount: number;
	readonly status?: string;
}
interface SerialKeySerialKeySchema {
	readonly campaignModelName: string;
	readonly code: string;
	readonly metadata?: string;
	readonly status?: string;
	readonly usedUserId?: string;
	readonly usedAt?: string;
}
interface SerialKeyAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface SerialKeyVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface SerialKeyConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface SerialKeyAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface SerialKeyTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface SerialKeyCampaignModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly enableCampaignCode?: boolean;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface SerialKeyLockoutSettingSchema {
	readonly maxFailedAttempts: number;
	readonly countingPeriodMinutes: number;
	readonly lockoutMinutes: number;
}
interface SerialKeyLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface SerialKeyTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface SerialKeyTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface SerialKeyGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface SerialKeyModelRegistry {
	Namespace: SerialKeyNamespaceSchema;
	IssueJob: SerialKeyIssueJobSchema;
	SerialKey: SerialKeySerialKeySchema;
	AcquireAction: SerialKeyAcquireActionSchema;
	VerifyActionResult: SerialKeyVerifyActionResultSchema;
	ConsumeActionResult: SerialKeyConsumeActionResultSchema;
	AcquireActionResult: SerialKeyAcquireActionResultSchema;
	TransactionResult: SerialKeyTransactionResultSchema;
	CampaignModel: SerialKeyCampaignModelSchema;
	LockoutSetting: SerialKeyLockoutSettingSchema;
	LogSetting: SerialKeyLogSettingSchema;
	TransactionSetting: SerialKeyTransactionSettingSchema;
	TransactionSettingV2: SerialKeyTransactionSettingV2Schema;
	GitHubCheckoutSetting: SerialKeyGitHubCheckoutSettingSchema;
}
interface ShowcaseNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: ShowcaseTransactionSettingV2Schema;
	readonly buyScript?: ShowcaseScriptSettingSchema;
	readonly logSetting?: ShowcaseLogSettingSchema;
}
interface ShowcaseSalesItemSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly bonuses?: readonly ShowcaseBonusSchema[];
}
interface ShowcaseSalesItemGroupSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly salesItems?: readonly ShowcaseSalesItemSchema[];
}
interface ShowcaseShowcaseSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly salesPeriodEventId?: string;
	readonly displayItems?: readonly ShowcaseDisplayItemSchema[];
}
interface ShowcaseDisplayItemSchema {
	readonly displayItemId?: string;
	readonly type: string;
	readonly salesItem?: ShowcaseSalesItemSchema;
	readonly salesItemGroup?: ShowcaseSalesItemGroupSchema;
	readonly salesPeriodEventId?: string;
}
interface ShowcaseRandomShowcaseSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly maximumNumberOfChoice: number;
	readonly displayItems?: readonly ShowcaseRandomDisplayItemModelSchema[];
	readonly baseTimestamp: string;
	readonly resetIntervalHours: number;
	readonly salesPeriodEventId?: string;
}
interface ShowcasePurchaseCountSchema {
	readonly name: string;
	readonly count: number;
}
interface ShowcaseRandomDisplayItemSchema {
	readonly showcaseName: string;
	readonly name?: string;
	readonly metadata?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly currentPurchaseCount: number;
	readonly maximumPurchaseCount: number;
}
interface ShowcaseRandomDisplayItemModelSchema {
	readonly name?: string;
	readonly metadata?: string;
	readonly verifyActions?: readonly TransactionVerifyActionSchema[];
	readonly consumeActions?: readonly TransactionConsumeActionSchema[];
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
	readonly stock: number;
	readonly weight: number;
}
interface ShowcaseConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ShowcaseVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ShowcaseAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface ShowcaseBonusSchema {
	readonly routeKey: string;
	readonly acquireActions?: readonly TransactionAcquireActionSchema[];
}
interface ShowcaseConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface ShowcaseVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface ShowcaseConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface ShowcaseAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface ShowcaseTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface ShowcaseGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface ShowcaseLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface ShowcaseTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface ShowcaseTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface ShowcaseScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface ShowcaseModelRegistry {
	Namespace: ShowcaseNamespaceSchema;
	SalesItem: ShowcaseSalesItemSchema;
	SalesItemGroup: ShowcaseSalesItemGroupSchema;
	Showcase: ShowcaseShowcaseSchema;
	DisplayItem: ShowcaseDisplayItemSchema;
	RandomShowcase: ShowcaseRandomShowcaseSchema;
	PurchaseCount: ShowcasePurchaseCountSchema;
	RandomDisplayItem: ShowcaseRandomDisplayItemSchema;
	RandomDisplayItemModel: ShowcaseRandomDisplayItemModelSchema;
	ConsumeAction: ShowcaseConsumeActionSchema;
	VerifyAction: ShowcaseVerifyActionSchema;
	AcquireAction: ShowcaseAcquireActionSchema;
	Bonus: ShowcaseBonusSchema;
	Config: ShowcaseConfigSchema;
	VerifyActionResult: ShowcaseVerifyActionResultSchema;
	ConsumeActionResult: ShowcaseConsumeActionResultSchema;
	AcquireActionResult: ShowcaseAcquireActionResultSchema;
	TransactionResult: ShowcaseTransactionResultSchema;
	GitHubCheckoutSetting: ShowcaseGitHubCheckoutSettingSchema;
	LogSetting: ShowcaseLogSettingSchema;
	TransactionSetting: ShowcaseTransactionSettingSchema;
	TransactionSettingV2: ShowcaseTransactionSettingV2Schema;
	ScriptSetting: ShowcaseScriptSettingSchema;
}
interface SkillTreeNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: SkillTreeTransactionSettingV2Schema;
	readonly releaseScript?: SkillTreeScriptSettingSchema;
	readonly restrainScript?: SkillTreeScriptSettingSchema;
	readonly logSetting?: SkillTreeLogSettingSchema;
}
interface SkillTreeNodeModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly releaseVerifyActions?: readonly TransactionVerifyActionSchema[];
	readonly releaseConsumeActions?: readonly TransactionConsumeActionSchema[];
	readonly premiseNodeNames?: readonly string[];
}
interface SkillTreeStatusSchema {
	readonly statusId: string;
	readonly userId: string;
	readonly propertyId: string;
	readonly releasedNodeNames?: readonly string[];
	readonly revertAcquireActions?: readonly TransactionAcquireActionSchema[];
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface SkillTreeConfigSchema {
	readonly key: string;
	readonly value?: string;
}
interface SkillTreeConsumeActionSchema {
	readonly action: string;
	readonly request: string;
}
interface SkillTreeVerifyActionSchema {
	readonly action: string;
	readonly request: string;
}
interface SkillTreeAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface SkillTreeVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface SkillTreeConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface SkillTreeAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface SkillTreeTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface SkillTreeGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface SkillTreeScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface SkillTreeTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface SkillTreeTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface SkillTreeLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface SkillTreeModelRegistry {
	Namespace: SkillTreeNamespaceSchema;
	NodeModel: SkillTreeNodeModelSchema;
	Status: SkillTreeStatusSchema;
	Config: SkillTreeConfigSchema;
	ConsumeAction: SkillTreeConsumeActionSchema;
	VerifyAction: SkillTreeVerifyActionSchema;
	AcquireAction: SkillTreeAcquireActionSchema;
	VerifyActionResult: SkillTreeVerifyActionResultSchema;
	ConsumeActionResult: SkillTreeConsumeActionResultSchema;
	AcquireActionResult: SkillTreeAcquireActionResultSchema;
	TransactionResult: SkillTreeTransactionResultSchema;
	GitHubCheckoutSetting: SkillTreeGitHubCheckoutSettingSchema;
	ScriptSetting: SkillTreeScriptSettingSchema;
	TransactionSetting: SkillTreeTransactionSettingSchema;
	TransactionSettingV2: SkillTreeTransactionSettingV2Schema;
	LogSetting: SkillTreeLogSettingSchema;
}
interface StaminaNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: StaminaTransactionSettingV2Schema;
	readonly overflowTriggerScript?: string;
	readonly logSetting?: StaminaLogSettingSchema;
}
interface StaminaStaminaModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly recoverIntervalMinutes: number;
	readonly recoverValue?: number;
	readonly initialCapacity: number;
	readonly isOverflow: boolean;
	readonly maxCapacity?: number;
	readonly maxStaminaTable?: StaminaMaxStaminaTableSchema;
	readonly recoverIntervalTable?: StaminaRecoverIntervalTableSchema;
	readonly recoverValueTable?: StaminaRecoverValueTableSchema;
}
interface StaminaMaxStaminaTableSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly experienceModelId: string;
	readonly values: readonly number[];
}
interface StaminaRecoverIntervalTableSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly experienceModelId: string;
	readonly values: readonly number[];
}
interface StaminaRecoverValueTableSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly experienceModelId: string;
	readonly values: readonly number[];
}
interface StaminaStaminaSchema {
	readonly staminaId: string;
	readonly staminaName: string;
	readonly userId: string;
	readonly value: number;
	readonly maxValue: number;
	readonly recoverIntervalMinutes?: number;
	readonly recoverValue?: number;
	readonly overflowValue: number;
	readonly nextRecoverAt?: string;
	readonly lastRecoveredAt?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface StaminaGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface StaminaLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface StaminaScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface StaminaTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface StaminaTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface StaminaAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface StaminaModelRegistry {
	Namespace: StaminaNamespaceSchema;
	StaminaModel: StaminaStaminaModelSchema;
	MaxStaminaTable: StaminaMaxStaminaTableSchema;
	RecoverIntervalTable: StaminaRecoverIntervalTableSchema;
	RecoverValueTable: StaminaRecoverValueTableSchema;
	Stamina: StaminaStaminaSchema;
	GitHubCheckoutSetting: StaminaGitHubCheckoutSettingSchema;
	LogSetting: StaminaLogSettingSchema;
	ScriptSetting: StaminaScriptSettingSchema;
	TransactionSetting: StaminaTransactionSettingSchema;
	TransactionSettingV2: StaminaTransactionSettingV2Schema;
	AcquireAction: StaminaAcquireActionSchema;
}
interface StateMachineNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly supportSpeculativeExecution?: string;
	readonly transactionSettingV2?: StateMachineTransactionSettingV2Schema;
	readonly startScript?: StateMachineScriptSettingSchema;
	readonly passScript?: StateMachineScriptSettingSchema;
	readonly errorScript?: StateMachineScriptSettingSchema;
	readonly lowestStateMachineVersion?: string;
	readonly allowDeleteStatus?: boolean;
	readonly logSetting?: StateMachineLogSettingSchema;
}
interface StateMachineStatusSchema {
	readonly statusId: string;
	readonly userId: string;
	readonly name?: string;
	readonly stateMachineVersion: number;
	readonly enableSpeculativeExecution?: string;
	readonly stateMachineDefinition?: string;
	readonly randomStatus?: StateMachineRandomStatusSchema;
	readonly stacks?: readonly StateMachineStackEntrySchema[];
	readonly variables?: readonly StateMachineVariableSchema[];
	readonly status?: string;
	readonly lastError?: string;
	readonly transitionCount?: number;
	readonly createdAt?: string;
	readonly updatedAt?: string;
}
interface StateMachineStackEntrySchema {
	readonly stateMachineName: string;
	readonly taskName: string;
}
interface StateMachineVariableSchema {
	readonly stateMachineName: string;
	readonly value: string;
}
interface StateMachineTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface StateMachineTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface StateMachineAcquireActionSchema {
	readonly action: string;
	readonly request: string;
}
interface StateMachineEventSchema {
	readonly eventType: string;
	readonly changeStateEvent?: StateMachineChangeStateEventSchema;
	readonly emitEvent?: StateMachineEmitEventSchema;
}
interface StateMachineChangeStateEventSchema {
	readonly taskName: string;
	readonly hash: string;
	readonly timestamp: string;
}
interface StateMachineEmitEventSchema {
	readonly event: string;
	readonly parameters: string;
	readonly timestamp: string;
}
interface StateMachineRandomStatusSchema {
	readonly seed: number;
	readonly used?: readonly StateMachineRandomUsedSchema[];
}
interface StateMachineRandomUsedSchema {
	readonly category: number;
	readonly used: number;
}
interface StateMachineVerifyActionResultSchema {
	readonly action: string;
	readonly verifyRequest: string;
	readonly statusCode?: number;
	readonly verifyResult?: string;
}
interface StateMachineConsumeActionResultSchema {
	readonly action: string;
	readonly consumeRequest: string;
	readonly statusCode?: number;
	readonly consumeResult?: string;
}
interface StateMachineAcquireActionResultSchema {
	readonly action: string;
	readonly acquireRequest: string;
	readonly statusCode?: number;
	readonly acquireResult?: string;
}
interface StateMachineTransactionResultSchema {
	readonly transactionId: string;
	readonly verifyResults?: readonly unknown[];
	readonly consumeResults?: readonly unknown[];
	readonly acquireResults?: readonly unknown[];
}
interface StateMachineLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface StateMachineScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface StateMachineModelRegistry {
	Namespace: StateMachineNamespaceSchema;
	Status: StateMachineStatusSchema;
	StackEntry: StateMachineStackEntrySchema;
	Variable: StateMachineVariableSchema;
	TransactionSetting: StateMachineTransactionSettingSchema;
	TransactionSettingV2: StateMachineTransactionSettingV2Schema;
	AcquireAction: StateMachineAcquireActionSchema;
	Event: StateMachineEventSchema;
	ChangeStateEvent: StateMachineChangeStateEventSchema;
	EmitEvent: StateMachineEmitEventSchema;
	RandomStatus: StateMachineRandomStatusSchema;
	RandomUsed: StateMachineRandomUsedSchema;
	VerifyActionResult: StateMachineVerifyActionResultSchema;
	ConsumeActionResult: StateMachineConsumeActionResultSchema;
	AcquireActionResult: StateMachineAcquireActionResultSchema;
	TransactionResult: StateMachineTransactionResultSchema;
	LogSetting: StateMachineLogSettingSchema;
	ScriptSetting: StateMachineScriptSettingSchema;
}
interface VersionNamespaceSchema {
	readonly name: string;
	readonly description?: string;
	readonly transactionSettingV2?: VersionTransactionSettingV2Schema;
	readonly assumeUserId: string;
	readonly enforceOnAllRequests?: boolean;
	readonly enforcementExemptSecurityPolicyId?: string;
	readonly acceptVersionScript?: VersionScriptSettingSchema;
	readonly checkVersionTriggerScriptId?: string;
	readonly logSetting?: VersionLogSettingSchema;
}
interface VersionVersionModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly scope: string;
	readonly type?: string;
	readonly currentVersion?: VersionVersionSchema;
	readonly warningVersion?: VersionVersionSchema;
	readonly errorVersion?: VersionVersionSchema;
	readonly scheduleVersions?: readonly VersionScheduleVersionSchema[];
	readonly needSignature?: boolean;
	readonly signatureKeyId?: string;
	readonly approveRequirement?: string;
}
interface VersionMaintenanceModelSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly scheduleEventId: string;
	readonly denySecurityPolicyId?: string;
	readonly allowUserIds?: readonly string[];
}
interface VersionAcceptVersionSchema {
	readonly acceptVersionId: string;
	readonly versionName: string;
	readonly userId: string;
	readonly version: VersionVersionSchema;
	readonly status?: string;
	readonly createdAt?: string;
	readonly updatedAt?: string;
	readonly revision?: number;
}
interface VersionStatusSchema {
	readonly versionModel: VersionVersionModelSchema;
	readonly currentVersion?: VersionVersionSchema;
}
interface VersionMaintenanceSchema {
	readonly name: string;
	readonly metadata?: string;
	readonly stopsAllApis: boolean;
	readonly endAt?: string;
}
interface VersionTargetVersionSchema {
	readonly versionName: string;
	readonly body?: string;
	readonly signature?: string;
	readonly version?: VersionVersionSchema;
}
interface VersionSignTargetVersionSchema {
	readonly region: string;
	readonly namespaceName: string;
	readonly versionName: string;
	readonly version: VersionVersionSchema;
}
interface VersionScriptSettingSchema {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
interface VersionGitHubCheckoutSettingSchema {
	readonly apiKeyId: string;
	readonly repositoryName: string;
	readonly sourcePath: string;
	readonly referenceType: string;
	readonly commitHash?: string;
	readonly branchName?: string;
	readonly tagName?: string;
}
interface VersionLogSettingSchema {
	readonly loggingNamespaceId: string;
}
interface VersionTransactionSettingSchema {
	readonly enableAutoRun?: boolean;
	readonly enableAtomicCommit?: boolean;
	readonly transactionUseDistributor?: boolean;
	readonly commitScriptResultInUseDistributor?: boolean;
	readonly acquireActionUseJobQueue?: boolean;
	readonly enableSequentialExecution?: boolean;
	readonly distributorNamespaceId?: string;
	readonly queueNamespaceId?: string;
}
interface VersionTransactionSettingV2Schema {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
interface VersionVersionSchema {
	readonly major: number;
	readonly minor: number;
	readonly micro: number;
}
interface VersionScheduleVersionSchema {
	readonly currentVersion: VersionVersionSchema;
	readonly warningVersion: VersionVersionSchema;
	readonly errorVersion: VersionVersionSchema;
	readonly scheduleEventId?: string;
}
interface VersionModelRegistry {
	Namespace: VersionNamespaceSchema;
	VersionModel: VersionVersionModelSchema;
	MaintenanceModel: VersionMaintenanceModelSchema;
	AcceptVersion: VersionAcceptVersionSchema;
	Status: VersionStatusSchema;
	Maintenance: VersionMaintenanceSchema;
	TargetVersion: VersionTargetVersionSchema;
	SignTargetVersion: VersionSignTargetVersionSchema;
	ScriptSetting: VersionScriptSettingSchema;
	GitHubCheckoutSetting: VersionGitHubCheckoutSettingSchema;
	LogSetting: VersionLogSettingSchema;
	TransactionSetting: VersionTransactionSettingSchema;
	TransactionSettingV2: VersionTransactionSettingV2Schema;
	Version: VersionVersionSchema;
	ScheduleVersion: VersionScheduleVersionSchema;
}
interface Gs2ServiceRegistry {
	account: AccountModelRegistry;
	adReward: AdRewardModelRegistry;
	auth: AuthModelRegistry;
	buff: BuffModelRegistry;
	chat: ChatModelRegistry;
	datastore: DatastoreModelRegistry;
	deploy: DeployModelRegistry;
	dictionary: DictionaryModelRegistry;
	distributor: DistributorModelRegistry;
	enchant: EnchantModelRegistry;
	enhance: EnhanceModelRegistry;
	exchange: ExchangeModelRegistry;
	experience: ExperienceModelRegistry;
	formation: FormationModelRegistry;
	friend: FriendModelRegistry;
	gateway: GatewayModelRegistry;
	grade: GradeModelRegistry;
	guild: GuildModelRegistry;
	idle: IdleModelRegistry;
	inbox: InboxModelRegistry;
	inventory: InventoryModelRegistry;
	limit: LimitModelRegistry;
	lock: LockModelRegistry;
	log: LogModelRegistry;
	loginReward: LoginRewardModelRegistry;
	lottery: LotteryModelRegistry;
	matchmaking: MatchmakingModelRegistry;
	mission: MissionModelRegistry;
	money2: Money2ModelRegistry;
	news: NewsModelRegistry;
	quest: QuestModelRegistry;
	ranking2: Ranking2ModelRegistry;
	realtime: RealtimeModelRegistry;
	schedule: ScheduleModelRegistry;
	script: ScriptModelRegistry;
	seasonRating: SeasonRatingModelRegistry;
	serialKey: SerialKeyModelRegistry;
	showcase: ShowcaseModelRegistry;
	skillTree: SkillTreeModelRegistry;
	stamina: StaminaModelRegistry;
	stateMachine: StateMachineModelRegistry;
	transaction: TransactionModelRegistry;
	version: VersionModelRegistry;
}
type Gs2ServiceName = keyof Gs2ServiceRegistry;
type ModelNameOf<S extends Gs2ServiceName> = keyof Gs2ServiceRegistry[S] & string;
type ModelSchemaOf<S extends Gs2ServiceName, M extends ModelNameOf<S>> = Gs2ServiceRegistry[S][M];
interface ModelRef<S extends Gs2ServiceName = Gs2ServiceName, M extends ModelNameOf<S> = ModelNameOf<S>> {
	readonly service: S;
	readonly modelName: M;
}
type ComparisonOperatorSnapshotDto = "eq" | "neq" | "gt" | "gte" | "lt" | "lte";
type JsonValue = string | number | boolean | null | {
	readonly [key: string]: JsonValue;
} | readonly JsonValue[];
type ResourceKindSnapshotDto = "masterData" | "userData";
interface ExternalResourceRefSnapshotDto {
	readonly sourcePackageId: string;
	readonly resourceKind: ResourceKindSnapshotDto;
	readonly resourceId: string;
}
type RequirementConditionSnapshotDto = {
	readonly kind: "eq" | "neq";
	readonly propertyName: string;
	readonly value: string | number | boolean;
} | {
	readonly kind: "gt" | "gte" | "lt" | "lte";
	readonly propertyName: string;
	readonly value: number;
} | {
	readonly kind: "isSet" | "isNotSet";
	readonly propertyName: string;
} | {
	readonly kind: "and";
	readonly children: readonly RequirementConditionSnapshotDto[];
} | {
	readonly kind: "or";
	readonly children: readonly RequirementConditionSnapshotDto[];
} | {
	readonly kind: "not";
	readonly child: RequirementConditionSnapshotDto;
};
type RequirementSnapshotDto = {
	readonly kind: "always";
} | {
	readonly kind: "never";
} | {
	readonly kind: "conditional";
	readonly condition: RequirementConditionSnapshotDto;
	readonly requiredWhenMet: boolean;
};
type ActionCategorySnapshotDto = "verify" | "consume" | "acquire";
interface LocalizedDisplayEntrySnapshotDto {
	readonly label?: string;
	readonly description?: string;
	readonly unit?: string;
}
interface LocalizedDisplaySnapshotDto {
	readonly [locale: string]: LocalizedDisplayEntrySnapshotDto;
}
type DomainPropertyValueSnapshotDto = JsonValue;
type UiImageModeSnapshotDto = "spriteResourcePath" | "addressableKey" | "url" | "assetReference";
type FileRequirementDto = RequirementSnapshotDto;
type FileDomainPropertyValueDto = DomainPropertyValueSnapshotDto;
declare const PRIMITIVE_TYPES: {
	readonly kinds: readonly ("string" | "int32" | "int64" | "float32" | "float64" | "bool" | "timestamp")[];
	has(value: unknown): value is "string" | "int32" | "int64" | "float32" | "float64" | "bool" | "timestamp";
};
type PrimitiveTypeKind = (typeof PRIMITIVE_TYPES.kinds)[number];
declare const COMPARISON_OPS: {
	readonly kinds: readonly ("eq" | "neq" | "gt" | "gte" | "lt" | "lte")[];
	has(value: unknown): value is "eq" | "neq" | "gt" | "gte" | "lt" | "lte";
};
type ComparisonOp = (typeof COMPARISON_OPS.kinds)[number];
type EqualityComparisonOp = Extract<ComparisonOp, "eq" | "neq">;
type OrderingComparisonOp = Exclude<ComparisonOp, EqualityComparisonOp>;
interface AndCondition<TCondition> {
	readonly kind: "and";
	readonly children: readonly TCondition[];
}
interface OrCondition<TCondition> {
	readonly kind: "or";
	readonly children: readonly TCondition[];
}
interface NotCondition<TCondition> {
	readonly kind: "not";
	readonly child: TCondition;
}
type ConditionPropertyName = string;
type RequirementCondition = {
	readonly kind: EqualityComparisonOp;
	readonly propertyName: ConditionPropertyName;
	readonly value: string | number | boolean;
} | {
	readonly kind: OrderingComparisonOp;
	readonly propertyName: ConditionPropertyName;
	readonly value: number;
} | {
	readonly kind: "isSet" | "isNotSet";
	readonly propertyName: ConditionPropertyName;
} | AndCondition<RequirementCondition> | OrCondition<RequirementCondition> | NotCondition<RequirementCondition>;
declare const BINDING_HINT_KINDS: {
	readonly kinds: readonly ("none" | "masterData" | "userData" | "assetDelivery")[];
	has(value: unknown): value is "none" | "masterData" | "userData" | "assetDelivery";
};
type BindingHintKind = (typeof BINDING_HINT_KINDS.kinds)[number];
/** An instance value of `PT.localizedString`: non-empty text per locale, such as `{ ja: "森の巡回", en: "Forest Patrol" }`. */
export type LocalizedStringValue = {
	readonly [locale: string]: string;
};
type PrimitivePropertyTypeNode = {
	readonly kind: "primitive";
	readonly primitiveType: PrimitiveTypeKind;
};
type LocalizedStringPropertyTypeNode = {
	readonly kind: "localizedString";
};
type EnumPropertyTypeNode = {
	readonly kind: "enum";
	readonly values: readonly string[];
};
type RefPropertyTypeNode = {
	readonly kind: "ref";
	readonly target: LazyDomainTypeTarget;
};
type InlinePropertyTypeNode = {
	readonly kind: "inline";
	readonly target: LazyDomainTypeTarget;
};
type InlineElementTypeNode = {
	readonly kind: "inlineElement";
	readonly schema: InlineElementDef;
};
type VerifyActionPropertyTypeNode = {
	readonly kind: "verifyAction";
};
type ConsumeActionPropertyTypeNode = {
	readonly kind: "consumeAction";
};
type AcquireActionPropertyTypeNode = {
	readonly kind: "acquireAction";
};
type PropertyElementTypeNode = PrimitivePropertyTypeNode | EnumPropertyTypeNode | RefPropertyTypeNode | InlinePropertyTypeNode | VerifyActionPropertyTypeNode | ConsumeActionPropertyTypeNode | AcquireActionPropertyTypeNode;
type ListPropertyTypeNode<TElement extends PropertyElementTypeNode | InlineElementTypeNode = PropertyElementTypeNode | InlineElementTypeNode> = {
	readonly kind: "list";
	readonly elementType: TElement;
};
type PropertyTypeNode = PropertyElementTypeNode | LocalizedStringPropertyTypeNode | ListPropertyTypeNode;
type PropertyValueOf<T> = T extends PropertySpec<infer TValue, boolean, PropertyTypeNode> ? TValue : FileDomainPropertyValueDto;
type IsRequiredProperty<T> = T extends PropertySpec<FileDomainPropertyValueDto, true, PropertyTypeNode, true> ? false : T extends PropertySpec<FileDomainPropertyValueDto, true, PropertyTypeNode> ? true : false;
interface PropertySpec<TValue extends FileDomainPropertyValueDto = FileDomainPropertyValueDto, TRequired extends boolean = boolean, TNode extends PropertyTypeNode = PropertyTypeNode, TUserData extends boolean = boolean> {
	readonly __brand: "PropertySpec";
	readonly __value?: TValue;
	readonly __required?: TRequired;
	readonly __userData?: TUserData;
	readonly type: TNode;
	readonly requirement: FileRequirementDto;
	readonly bindingHint?: BindingHintKind;
	readonly localizedDisplay?: LocalizedDisplaySnapshotDto;
	localizedDisplayOf(display: LocalizedDisplaySnapshotDto): PropertySpec<TValue, TRequired, TNode, TUserData>;
	display(display: LocalizedDisplaySnapshotDto): PropertySpec<TValue, TRequired, TNode, TUserData>;
	required(): PropertySpec<TValue, true, TNode, TUserData>;
	requiredWhen(condition: RequirementCondition, requiredWhenMet?: boolean): PropertySpec<TValue, false, TNode, TUserData>;
	optionalWhen(condition: RequirementCondition): PropertySpec<TValue, false, TNode, TUserData>;
	masterData(): PropertySpec<TValue, TRequired, TNode, false>;
	userData(): PropertySpec<TValue, TRequired, TNode, true>;
	assetDelivery(): PropertySpec<TValue, TRequired, TNode, false>;
}
export declare const PT: {
	readonly string: () => PropertySpec<string, false, PrimitivePropertyTypeNode, false>;
	readonly int32: () => PropertySpec<number, false, PrimitivePropertyTypeNode, false>;
	readonly int64: () => PropertySpec<number, false, PrimitivePropertyTypeNode, false>;
	readonly float32: () => PropertySpec<number, false, PrimitivePropertyTypeNode, false>;
	readonly float64: () => PropertySpec<number, false, PrimitivePropertyTypeNode, false>;
	readonly bool: () => PropertySpec<boolean, false, PrimitivePropertyTypeNode, false>;
	readonly timestamp: () => PropertySpec<string, false, PrimitivePropertyTypeNode, false>;
	/** Text per locale, delivered to the client as an asset: only `.assetDelivery()` is accepted. */
	readonly localizedString: () => PropertySpec<LocalizedStringValue, false, LocalizedStringPropertyTypeNode, false>;
	readonly enum: <T extends string>(...values: readonly T[]) => PropertySpec<T, false, EnumPropertyTypeNode, false>;
	readonly ref: (target: LazyDomainTypeTarget) => PropertySpec<string, false, RefPropertyTypeNode, false>;
	readonly inline: (target: LazyDomainTypeTarget) => PropertySpec<FileDomainPropertyValueDto, false, InlinePropertyTypeNode, false>;
	readonly inlineElement: (schema: InlineElementDef) => InlineElementTypeNode;
	readonly listOf: <TElement extends PropertySpec<FileDomainPropertyValueDto, boolean, PropertyElementTypeNode> | InlineElementTypeNode>(element: TElement) => PropertySpec<FileDomainPropertyValueDto, false, ListPropertyTypeNode, false>;
	readonly verifyAction: () => PropertySpec<FileDomainPropertyValueDto, false, VerifyActionPropertyTypeNode, false>;
	readonly consumeAction: () => PropertySpec<FileDomainPropertyValueDto, false, ConsumeActionPropertyTypeNode, false>;
	readonly acquireAction: () => PropertySpec<FileDomainPropertyValueDto, false, AcquireActionPropertyTypeNode, false>;
};
type ConditionScalar = string | number | boolean;
/** The signatures refuse the shapes the stored-condition parser rejects: a non-scalar comparison value and an empty junction. */
export declare const Cond: {
	readonly eq: (propertyName: string, value: ConditionScalar) => RequirementCondition;
	readonly neq: (propertyName: string, value: ConditionScalar) => RequirementCondition;
	readonly isSet: (propertyName: string) => RequirementCondition;
	readonly isNotSet: (propertyName: string) => RequirementCondition;
	readonly not: (condition: RequirementCondition) => RequirementCondition;
	readonly and: (conditions_0: RequirementCondition, ...conditions: RequirementCondition[]) => RequirementCondition;
	readonly or: (conditions_0: RequirementCondition, ...conditions: RequirementCondition[]) => RequirementCondition;
	readonly gt: (propertyName: string, value: number) => RequirementCondition;
	readonly lt: (propertyName: string, value: number) => RequirementCondition;
	readonly gte: (propertyName: string, value: number) => RequirementCondition;
	readonly lte: (propertyName: string, value: number) => RequirementCondition;
};
type ResourceKind = "masterData" | "userData";
type MasterResourceRef = MasterDataResourceDef | (() => MasterDataResourceDef);
type UserResourceRef = UserDataResourceDef | (() => UserDataResourceDef);
type AnyResourceRef = MasterResourceRef | UserResourceRef;
type ExternalResourceRefSpec = {
	readonly kind: "external";
	readonly sourcePackageId: string;
	readonly resourceKind: ResourceKind;
	readonly resourceId: string;
};
type MasterDataRowScopeSpec = {
	readonly kind: "allRows";
} | {
	readonly kind: "matched";
	readonly ancestor: MasterResourceRef;
	readonly direction: "childRefToAncestor" | "ancestorRefToChild";
	readonly refType: LazyDomainTypeTarget;
	readonly property: string;
} | {
	readonly kind: "fkFanout";
	readonly childType: LazyDomainTypeTarget;
	readonly fkProperty: string;
};
interface GrnFieldMountSpec {
	readonly parameterName: string;
	readonly mountedResource: MasterResourceRef | string;
	readonly keyMappings: readonly {
		readonly grnKeyName: string;
		readonly sourceKeyName: string;
	}[];
}
interface GrnKeyBindingSpec {
	readonly parameterName: string;
	readonly keyName: string;
	readonly directive: BindingDirective;
}
interface MasterDataResourceCommonSpec {
	readonly mount?: MountTarget;
	readonly domainPropertyBindings?: UntypedBindingRecord;
	readonly actionProgram?: ActionProgramInput;
	readonly actionPropertyPrograms?: Readonly<Record<string, ActionProgramInput>>;
	readonly rowScope?: MasterDataRowScopeSpec;
	readonly resourceLink?: AnyResourceRef | ExternalResourceRefSpec;
	readonly grnFieldMounts?: readonly GrnFieldMountSpec[];
	readonly grnKeyBindings?: readonly GrnKeyBindingSpec[];
	/**
	 * The settings of a namespace that dependent packages must not override, by path such as `exchangeScript`, each with the
	 * reason their authors read. A path covers everything below it, and may name a setting left unset.
	 */
	readonly locked?: Readonly<Record<string, LocalizedStringValue>>;
	readonly children?: readonly MasterDataResourceDef[];
}
interface MasterDataResourceSpec<S extends Gs2ServiceName = Gs2ServiceName, M extends ModelNameOf<S> = ModelNameOf<S>> extends MasterDataResourceCommonSpec {
	readonly model: ModelRef<S, M>;
	readonly bindings?: BindingRecord<ModelSchemaOf<S, M>>;
	readonly arrayChildren?: Partial<Readonly<Record<ArrayPropertyNameOf<ModelSchemaOf<S, M>> | (string & {}), readonly MasterDataResourceDef[]>>>;
}
interface MasterDataResourceDefSpec extends MasterDataResourceCommonSpec {
	readonly model: {
		readonly service: string;
		readonly modelName: string;
	};
	readonly bindings?: Readonly<Record<string, unknown>>;
	readonly arrayChildren?: Readonly<Record<string, readonly MasterDataResourceDef[] | undefined>>;
}
export interface MasterDataResourceDef {
	readonly kind: "masterDataResourceDef";
	readonly spec: MasterDataResourceDefSpec;
}
export declare function defineMasterDataResource<S extends Gs2ServiceName, M extends ModelNameOf<S>>(spec: MasterDataResourceSpec<S, M>): MasterDataResourceDef;
interface GrnRefBindingSpec {
	readonly parameterName: string;
	readonly grnFormat: string;
	readonly keyMappings: readonly {
		readonly extractedKeyName: string;
		readonly target: LazyDomainTypeTarget;
		readonly targetKeyProperty: string;
	}[];
}
interface ModelArrayDecodeBindingSpec {
	readonly parameterName: string;
	readonly target: LazyDomainTypeTarget;
	readonly targetListProperty: string;
	readonly fieldMappings: readonly {
		readonly fieldName: string;
		readonly targetProperty: string;
	}[];
	readonly idSourceField?: string;
}
interface ArrayMembershipMappingSpec {
	readonly parameterName: string;
	readonly child: LazyDomainTypeTarget;
	readonly targetKeyProperty: string;
	readonly targetProperty: string;
}
interface ElementProjectionBindingSpec {
	readonly parameterName: string;
	readonly target: LazyDomainTypeTarget;
	readonly entries: readonly {
		readonly selectors: readonly {
			readonly fieldName: string;
			readonly value: JsonValue;
		}[];
		readonly projections: readonly {
			readonly fieldName: string;
			readonly targetProperty: string;
		}[];
	}[];
}
interface TransformDecodeBindingSpec {
	readonly parameterName: string;
	readonly target: LazyDomainTypeTarget;
	readonly targetListProperty: string;
	readonly entries: readonly {
		readonly transform?: LazyActionTransformRef;
		readonly transformPackageId?: string;
		readonly transformId?: string;
		readonly arguments: readonly {
			readonly parameterName: string;
			readonly source: {
				readonly kind: "domainProperty";
				readonly propertyName: string;
			} | {
				readonly kind: "static";
				readonly value: JsonValue;
			};
		}[];
	}[];
}
interface KeyProjectionBindingSpec {
	readonly parameterName: string;
	readonly target: LazyDomainTypeTarget;
	readonly targetProperty: string;
}
interface UserDataResourceCommonSpec {
	readonly mount?: LazyDomainTypeTarget;
	readonly linkedMaster?: MasterResourceRef | string;
	readonly existenceProperty?: string;
	readonly domainPropertyBindings?: UntypedBindingRecord;
	readonly grnRefBindings?: readonly GrnRefBindingSpec[];
	readonly modelArrayDecodeBindings?: readonly ModelArrayDecodeBindingSpec[];
	readonly arrayMembershipMappings?: readonly ArrayMembershipMappingSpec[];
	readonly elementProjectionBindings?: readonly ElementProjectionBindingSpec[];
	readonly transformDecodeBindings?: readonly TransformDecodeBindingSpec[];
	readonly keyProjectionBindings?: readonly KeyProjectionBindingSpec[];
	readonly children?: readonly UserDataResourceDef[];
}
interface UserDataResourceSpec<S extends Gs2ServiceName = Gs2ServiceName, M extends ModelNameOf<S> = ModelNameOf<S>> extends UserDataResourceCommonSpec {
	readonly model: ModelRef<S, M>;
	readonly bindings?: BindingRecord<ModelSchemaOf<S, M>>;
}
interface UserDataResourceDefSpec extends UserDataResourceCommonSpec {
	readonly model: {
		readonly service: string;
		readonly modelName: string;
	};
	readonly bindings?: Readonly<Record<string, unknown>>;
}
export interface UserDataResourceDef {
	readonly kind: "userDataResourceDef";
	readonly spec: UserDataResourceDefSpec;
}
export declare function defineUserDataResource<S extends Gs2ServiceName, M extends ModelNameOf<S>>(spec: UserDataResourceSpec<S, M>): UserDataResourceDef;
type TransformTargetSpec = {
	readonly kind: "local";
	readonly transform: LazyActionTransformRef;
} | {
	readonly kind: "selected";
	readonly transformPackageId: string;
	readonly transformId: string;
};
type TransformArgumentSourceSpec = {
	readonly kind: "static";
	readonly value: JsonValue;
} | {
	readonly kind: "domainProperty";
	readonly source: BindingSourceSpec;
} | {
	readonly kind: "actionLiteral";
	readonly value: JsonValue;
} | {
	readonly kind: "placeholder";
	readonly value: string;
} | {
	readonly kind: "actionTransformRef";
	readonly invocation: TransformInvocationSpec;
};
interface TransformArgumentSpec {
	readonly parameterName: string;
	readonly source: TransformArgumentSourceSpec;
}
interface TransformInvocationSpec {
	readonly target: TransformTargetSpec;
	readonly arguments: readonly TransformArgumentSpec[];
}
type ActionProgramInput = {
	readonly kind: "concrete";
	readonly actionName: string;
	readonly requestBindings: UntypedBindingRecord;
} | {
	readonly kind: "domainProperty";
	readonly source?: BindingSourceSpec;
} | {
	readonly kind: "transform";
	readonly invocation: TransformInvocationSpec;
} | {
	readonly kind: "transformEntries";
	readonly entries: readonly TransformInvocationSpec[];
};
interface ArgHelper {
	static(parameterName: string, value: JsonValue): TransformArgumentSpec;
	domainProperty(parameterName: string, source: BindingSourceSpec): TransformArgumentSpec;
	actionLiteral(parameterName: string, value: JsonValue): TransformArgumentSpec;
	actionTransformRef(parameterName: string, target: LazyActionTransformRef, args: readonly TransformArgumentSpec[]): TransformArgumentSpec;
	actionTransformRef(parameterName: string, transformPackageId: string, transformId: string, args?: readonly TransformArgumentSpec[]): TransformArgumentSpec;
	placeholder(parameterName: string, value: string): TransformArgumentSpec;
}
export declare const Arg: ArgHelper;
interface ActionProgramHelper {
	concrete(actionName: string, requestBindings: UntypedBindingRecord): ActionProgramInput;
	domainProperty(source?: BindingSourceSpec): ActionProgramInput;
	transform(target: LazyActionTransformRef, args: readonly TransformArgumentSpec[]): ActionProgramInput;
	transform(transformPackageId: string, transformId: string, args?: readonly TransformArgumentSpec[]): ActionProgramInput;
	transformEntry(target: LazyActionTransformRef, args: readonly TransformArgumentSpec[]): TransformInvocationSpec;
	transformEntry(transformPackageId: string, transformId: string, args?: readonly TransformArgumentSpec[]): TransformInvocationSpec;
	transformEntries(entries: readonly TransformInvocationSpec[]): ActionProgramInput;
}
export declare const ActionProgram: ActionProgramHelper;
type OutputParameterMappingSpec = {
	readonly kind: "parameter";
	readonly sourceParameter: string;
} | {
	readonly kind: "static";
	readonly value: JsonValue;
} | {
	readonly kind: "placeholder";
	readonly value: string;
} | {
	readonly kind: "resourceKey";
} | {
	readonly kind: "mountedResourceProperty";
	readonly resource: AnyResourceRef | ExternalResourceRefSpec;
	readonly keyPropertyName?: string;
};
export declare const OutputMap: {
	readonly parameter: (sourceParameter: string) => OutputParameterMappingSpec;
	readonly static: (value: JsonValue) => OutputParameterMappingSpec;
	readonly placeholder: (value: string) => OutputParameterMappingSpec;
	readonly resourceKey: () => OutputParameterMappingSpec;
	readonly mountedResourceProperty: (resource: AnyResourceRef | ExternalResourceRefSpec, keyPropertyName?: string) => OutputParameterMappingSpec;
};
export interface ActionTransformConditionSpec {
	readonly sourceParameter: string;
	readonly operator: ComparisonOperatorSnapshotDto;
	readonly value: JsonValue;
}
export type DelegationArgSpec = {
	readonly kind: "parameter";
	readonly sourceParameter: string;
} | {
	readonly kind: "static";
	readonly value: JsonValue;
};
export interface ActionTransformDirectOutputSpec {
	readonly kind: "direct";
	readonly actionName: string;
	readonly resource?: AnyResourceRef | ExternalResourceRefSpec;
	readonly conditions?: readonly ActionTransformConditionSpec[];
	readonly parameterMappings?: Readonly<Record<string, OutputParameterMappingSpec>>;
}
type DelegationTargetSpec = ActionTransformDef | (() => ActionTransformDef) | {
	readonly transformPackageId: string;
	readonly transformId: string;
};
export interface ActionTransformDelegationOutputSpec {
	readonly kind: "delegation";
	readonly target: DelegationTargetSpec;
	readonly conditions?: readonly ActionTransformConditionSpec[];
	readonly arguments?: Readonly<Record<string, DelegationArgSpec>>;
}
export type ActionTransformOutputSpec = ActionTransformDirectOutputSpec | ActionTransformDelegationOutputSpec;
interface ActionTransformParameterSpec {
	readonly type: PropertySpec;
	readonly description?: string;
	readonly required?: boolean;
}
export interface ActionTransformSpec {
	readonly category: ActionCategorySnapshotDto;
	readonly parameters?: Readonly<Record<string, ActionTransformParameterSpec>>;
	readonly outputs: readonly ActionTransformOutputSpec[];
}
export interface ActionTransformDef<TName extends string = string> {
	readonly kind: "actionTransformDef";
	readonly name: TName;
	readonly spec: ActionTransformSpec;
}
type LazyActionTransformRef = ActionTransformDef | (() => ActionTransformDef);
export declare function defineActionTransform<TName extends string>(name: TName, spec: ActionTransformSpec): ActionTransformDef<TName>;
interface DelegatedActionTarget {
	readonly targetResource: ExternalResourceRefSnapshotDto;
	readonly targetActionKey: string;
}
type PublishedDelegatedActionParameters = Readonly<Record<string, {
	readonly type: string;
	readonly required: boolean;
}>>;
interface PublishedDelegatedAction {
	readonly targetResource: Omit<ExternalResourceRefSnapshotDto, "resourceKind"> & {
		readonly resourceKind: string;
	};
	readonly targetActionKey: string;
	/**
	 * What a button's `args` gives; the method fills every other parameter of the action. Absent for an action that does not resolve
	 * or is blocked, for the actions of inline schemas, and from older surfaces.
	 */
	readonly parameters?: PublishedDelegatedActionParameters;
}
interface PublishedUiComponentItem {
	readonly kind: string;
	readonly name: string;
	readonly packageId: string;
	readonly method?: string;
	/** The description its author gave it. */
	readonly description?: string;
	/** A `templateLabel`'s text: one for every player, or one per locale keyed by BCP 47 tag, `{key}` naming a source. */
	readonly template?: string | Readonly<Record<string, string>>;
	/** What a `label`, `countdown` or `templateLabel` shows while its value is unset; absent when its author gave none. */
	readonly fallbackText?: string;
	/** True for a `countdown` that invalidates its row's handler once it reaches zero; absent when it does not. */
	readonly invalidateAtZero?: boolean;
}
interface PublishedInlineElementSchema {
	readonly properties: Readonly<Record<string, string>>;
	readonly elementKey: readonly string[] | null;
	readonly delegatedActions?: DependencySurfaceType["delegatedActions"];
	readonly inlineSchemas?: Readonly<Record<string, PublishedInlineElementSchema>>;
	readonly uiComponents?: Readonly<Record<string, PublishedUiComponentItem>>;
}
type PublishedRequirementCondition = {
	readonly kind: string;
	readonly propertyName: string;
	readonly value?: string | number | boolean;
} | {
	readonly kind: string;
	readonly children: readonly PublishedRequirementCondition[];
} | {
	readonly kind: string;
	readonly child: PublishedRequirementCondition;
};
interface PublishedPropertyDetail {
	readonly type: string;
	/** `always`, `never` or `conditional`. */
	readonly requirement: string;
	/** Only for a `conditional` requirement: its condition and `requiredWhenMet`, as `requiredWhen` takes them. */
	readonly condition?: PublishedRequirementCondition;
	readonly requiredWhenMet?: boolean;
	/** `none`, `masterData`, `userData` or `assetDelivery`. */
	readonly bindingHint: string;
	readonly display?: LocalizedDisplaySnapshotDto;
}
interface PublishedTransformParameter {
	readonly type: string;
	readonly required: boolean;
	readonly description?: string;
}
interface PublishedTransformSignature {
	readonly category: string;
	readonly parameters: Readonly<Record<string, PublishedTransformParameter>>;
}
interface PublishedResourceMounts {
	readonly masterData: readonly string[];
	readonly userData: readonly string[];
}
interface DependencySurfaceType {
	/** Keep the declaring id for direct-source links even when canonical identity belongs to another package. */
	readonly id: string;
	readonly singleEntry: boolean;
	/**
	 * The one row id of a single-entry type, which generated Handlers hold and `UiSource.rowProp` must name; an overlay rename keeps
	 * it. Absent for other types and from older surfaces.
	 */
	readonly singleEntryRowId?: string;
	/**
	 * The effective names of the composite key's members in ascending order of their property ids, the order their values join with
	 * `.` into a row id. Absent for a type without a composite key, for one with a member that is not one of its properties, and
	 * from older surfaces.
	 */
	readonly compositeKey?: readonly string[];
	/** Preserve canonical identity across re-exporting overlays. */
	readonly canonicalPackageId: string;
	readonly canonicalTypeId: string;
	/** Effective names and IDs, including inherited and aliased properties, for read-only lookup. */
	readonly properties: Readonly<Record<string, string>>;
	/** Absent from surfaces written before property details were published. */
	readonly propertyDetails?: Readonly<Record<string, PublishedPropertyDetail>>;
	/** Effective action targets include inherited registrations selected by compilation. */
	readonly delegatedActions?: Readonly<Record<string, PublishedDelegatedAction>>;
	/** Each owned schema is nested under its declaring property, never a separate type. */
	readonly inlineSchemas?: Readonly<Record<string, PublishedInlineElementSchema>>;
	/**
	 * The effective row order in an overlay's `sort` form: `key` null for the id, `direction` `asc` or `desc` (a string, as JSON imports
	 * widen it). Absent for id ascending and from older surfaces.
	 */
	readonly sort?: {
		readonly key: string | null;
		readonly direction: string;
	};
	/**
	 * Ids of the rows the package itself ships of the type, sorted; empty when it ships none. Other packages of the lineage list
	 * theirs in their own surfaces. Absent from surfaces written before rows were published.
	 */
	readonly shippedRowIds?: readonly string[];
	/**
	 * The UI items of the type by class name, the dependency's own and those of the packages it overlays. Code generation gives
	 * every item of a lineage a class named after the type's one generated name, so an overlay's item replaces an item of the
	 * same class name. Absent from surfaces written before UI components were published.
	 */
	readonly uiComponents?: Readonly<Record<string, PublishedUiComponentItem>>;
	/**
	 * The class names of the Handlers Unity code generation writes for the rows of the type (`<Type>Handler`, `<Type>ListHandler`,
	 * `<Type>ListItemHandler`, `<Type>ListBy<Ref>Handler`), judged on the package and its dependencies. Empty when it writes none, so
	 * no UI component on the type and no `UiSource.rowProp` of it can be generated. Absent when generation refuses the type.
	 */
	readonly generatedHandlers?: readonly string[];
	/** The package's own resources mounted on the type; other packages that overlay it list theirs in their own surfaces. */
	readonly mountedBy?: PublishedResourceMounts;
}
interface PublishedNamespace {
	readonly id: string;
	/** Absent when the name is not one fixed text. */
	readonly name?: string;
	/**
	 * The settings dependents must not override, with everything below each, and why; absent when there are none. A value may be
	 * `undefined` because TypeScript types a surface's JSON so when two namespaces of a service lock different settings.
	 */
	readonly locked?: Readonly<Record<string, LocalizedStringValue | undefined>>;
}
export interface DependencySurface {
	readonly schemaVersion: number;
	readonly packageId: string;
	readonly types: Readonly<Record<string, DependencySurfaceType>>;
	/** Ids of the rows the package ships of a dependency's type it does not declare, keyed `<canonicalPackageId>:<canonicalTypeId>`. */
	readonly shippedRowsOfDependencyTypes?: Readonly<Record<string, readonly string[]>>;
	readonly actionTransforms: Readonly<Record<string, string>>;
	/** Absent from surfaces written before signatures were published; `transformCall` refuses those. */
	readonly actionTransformSignatures?: Readonly<Record<string, PublishedTransformSignature>>;
	/** Use service.modelName coordinates to distinguish resources with the same model name in different services. */
	readonly masterDataResources: Readonly<Record<string, string>>;
	/** The namespaces the package declares, by service. Absent from surfaces written before namespaces were published. */
	readonly namespaces?: Readonly<Record<string, readonly PublishedNamespace[]>>;
	/** The package's usage notes, Markdown telling an author how to use it. Absent when it has none and from older surfaces. */
	readonly usageNotes?: string;
}
interface DependencyOverlaySource {
	readonly directSourcePackageId: string;
	readonly directSourceTypeId: string;
	/** Build-only coordinates published by the dependency; persistence retains only the direct source. */
	readonly canonicalType: {
		readonly packageId: string;
		readonly domainTypeId: string;
	};
}
interface DependencyOverlayOptions<TPublished extends Readonly<Record<string, string>> = Readonly<Record<string, string>>> {
	readonly source: DependencyOverlaySource;
	readonly singleEntry?: boolean;
	/** The one row id of a single-entry type, when the surface tells it; a row or `UiSource.rowProp` naming another id can never match. */
	readonly singleEntryRowId?: string;
	/** Overlay sources expose their additions only; inherited names must be read from the surface that declares them. */
	readonly publishedProperties?: TPublished;
	/** What the surface tells of each published property; absent for a surface written before property details were published. */
	readonly publishedPropertyDetails?: Readonly<Record<string, PublishedPropertyDetail>>;
	/** The types of the dependency its published properties refer to, by the name their details write in `ref<...>`. */
	readonly publishedRefTargets?: Readonly<Record<string, DependencyOverlaySource>>;
	/** Carry structural action targets so component buttons can be authored by method name. */
	readonly publishedDelegatedActions?: Readonly<Record<string, DelegatedActionTarget>>;
	readonly publishedInlineSchemas?: Readonly<Record<string, PublishedInlineElementSchema>>;
}
/** Carry the full source so attachments can synthesize an overlay without writing into dependency files; authored rows use its canonical id directly. */
export interface DependencyDomainTypeRef<TPublished extends Readonly<Record<string, string>> = Readonly<Record<string, string>>> extends DependencyOverlayOptions<TPublished> {
	readonly kind: "dependencyDomainType";
	readonly packageId: string;
	readonly typeName: string;
	readonly singleEntry: boolean;
	readonly publishedProperties: TPublished;
	readonly publishedDelegatedActions: Readonly<Record<string, DelegatedActionTarget>>;
}
/**
 * The call part of an overlay's `actionPropertyTransforms` entry; spread it beside `targetProperty` and `mode`. `TName` is the
 * property names its arguments read, which the overlay checks against its own; by default it reads none.
 */
export interface TransformCall<TName extends string = never> {
	readonly transformPackageId: string;
	readonly transformId: string;
	/** The name it was called by, which build errors use to point at the entry. */
	readonly transformName?: string;
	readonly arguments: readonly DomainTypeTransformArgumentDef<TName>[];
}
type SortDirection = "asc" | "desc";
export type InstanceValues = Readonly<Record<string, FileDomainPropertyValueDto | undefined>>;
type RequiredPropKeys<TProps extends Readonly<Record<string, PropertySpec>>> = {
	[K in keyof TProps & string]: IsRequiredProperty<TProps[K]> extends true ? K : never;
}[keyof TProps & string];
type OptionalPropKeys<TProps extends Readonly<Record<string, PropertySpec>>> = {
	[K in keyof TProps & string]: IsRequiredProperty<TProps[K]> extends true ? never : K;
}[keyof TProps & string];
type InferredProps<TProps extends Readonly<Record<string, PropertySpec>>> = {
	readonly [K in RequiredPropKeys<TProps>]: PropertyValueOf<TProps[K]>;
} & {
	readonly [K in OptionalPropKeys<TProps>]?: PropertyValueOf<TProps[K]>;
};
type PublishedProps<TOptions> = TOptions extends {
	readonly publishedProperties?: infer P;
} ? {
	readonly [K in keyof P & string]?: FileDomainPropertyValueDto;
} : Readonly<Record<string, never>>;
type KnownNames<T> = string extends keyof T ? [
	T[keyof T & string]
] extends [
	never
] ? never : string : keyof T & string;
/**
 * The property names a slot of `T` resolves: declared, published (inherited) and the reserved `"id"`. `string` where they are not
 * known statically (an inline element, a widened handle), which leaves the name to `dsl build`.
 */
export type PropertyNameOf<T> = T extends () => infer TInner ? PropertyNameOf<TInner> : T extends DependencyDomainTypeRef<infer TPublished> ? KnownNames<TPublished> | "id" : T extends LocalDomainTypeDef<string, infer TProps> ? KnownNames<TProps> | "id" : T extends OverlayDomainTypeDef<string, infer TProps, infer TPublished> ? KnownNames<TProps> | KnownNames<TPublished> | "id" : string;
type PropertyIdText = `prop_${string}`;
type DomainTypeListValueSourceDef = {
	readonly kind: "domainProperty";
	readonly propertyName: string;
} | {
	readonly kind: "static";
	readonly value: JsonValue;
};
type DomainTypeListEntryOverrideDef = {
	readonly kind: "value";
	readonly source: DomainTypeListValueSourceDef;
} | {
	readonly kind: "fields";
	readonly fields: readonly {
		readonly name: string;
		readonly source: DomainTypeListValueSourceDef;
	}[];
};
type DomainTypeParameterOverrideSourceDef = DomainTypeListValueSourceDef | {
	readonly kind: "actionLiteral";
	readonly value: JsonValue;
} | {
	readonly kind: "listEntries";
	readonly entries: readonly DomainTypeListEntryOverrideDef[];
};
interface DelegatedActionParameterOverrideDef {
	readonly parameterName: string;
	readonly source: DomainTypeParameterOverrideSourceDef;
}
export interface DelegatedActionDef {
	readonly targetActionKey: string;
	readonly targetResource: AnyResourceRef;
	readonly parameterOverrides?: readonly DelegatedActionParameterOverrideDef[];
}
type DomainTypeTransformArgumentSourceDef<TName extends string = string> = {
	readonly kind: "domainProperty";
	readonly propertyName: TName;
} | {
	readonly kind: "static";
	readonly value: JsonValue;
} | {
	readonly kind: "actionLiteral";
	readonly value: JsonValue;
} | {
	readonly kind: "placeholder";
	readonly value: string;
} | {
	readonly kind: "actionTransformRef";
	readonly invocation: {
		readonly transform?: LazyActionTransformRef;
		readonly transformPackageId?: string;
		readonly transformId?: string;
		readonly arguments: readonly DomainTypeTransformArgumentDef<TName>[];
	};
};
type DomainPropertyArgumentSourceDef<TName extends string = string> = Extract<DomainTypeTransformArgumentSourceDef<TName>, {
	readonly kind: "domainProperty";
}>;
interface DomainTypeTransformArgumentDef<TName extends string = string> {
	readonly parameterName: string;
	readonly source: DomainTypeTransformArgumentSourceDef<TName>;
}
interface TransformCallDef<TName extends string> {
	/** Local transform handle (or thunk) or dependency transform coordinates. */
	readonly transform?: LazyActionTransformRef;
	readonly transformPackageId?: string;
	readonly transformId?: string;
	/** The dependency transform's name, which build errors use to point at the entry. */
	readonly transformName?: string;
	readonly arguments: readonly DomainTypeTransformArgumentDef<TName>[];
}
/** Holds when the row's `property` compares to `value`; a property the row leaves unset holds for no operator. */
export interface ActionCallConditionDef<TName extends string = string> extends Omit<ActionTransformConditionSpec, "sourceParameter"> {
	readonly property: TName;
}
/** One of several calls attached to one action property; a row whose values miss a condition of `when` gets none of its actions. */
export interface ActionCallDef<TName extends string = string> extends TransformCallDef<TName> {
	readonly when?: readonly ActionCallConditionDef<TName>[];
}
interface ActionPropertyTargetDef<TName extends string> {
	readonly targetProperty: TName;
	readonly mode?: "replace" | "append";
}
interface SingleActionPropertyTransformDef<TName extends string = string> extends ActionPropertyTargetDef<TName>, TransformCallDef<TName> {
	readonly calls?: undefined;
	readonly name?: undefined;
	readonly when?: undefined;
}
interface ActionPropertyCallsDef<TName extends string = string> extends ActionPropertyTargetDef<TName> {
	/** The name of the transform the build writes; the type's name followed by the property's when left out. */
	readonly name?: string;
	readonly calls: readonly ActionCallDef<TName>[];
	readonly transform?: undefined;
	readonly transformPackageId?: undefined;
	readonly transformId?: undefined;
	readonly arguments?: undefined;
	readonly when?: undefined;
}
type OverlayActionPropertyTransformDef<TName extends string = string> = SingleActionPropertyTransformDef<TName> | ActionPropertyCallsDef<TName>;
interface SortSpec<TKey extends string = string> {
	readonly key: TKey | "id" | null;
	readonly direction?: SortDirection;
}
interface InlineElementSpec<TProps extends Readonly<Record<string, PropertySpec>> = Readonly<Record<string, PropertySpec>>> {
	readonly properties: TProps;
	readonly elementKey?: readonly KnownNames<NoInfer<TProps>>[];
	readonly sort?: SortSpec<KnownNames<NoInfer<TProps>>>;
	readonly localizedDisplay?: LocalizedDisplaySnapshotDto;
	readonly localizedProperties?: Partial<Readonly<Record<KnownNames<NoInfer<TProps>> | "id", LocalizedDisplaySnapshotDto>>>;
	readonly delegatedActions?: Readonly<Record<string, DelegatedActionDef>>;
}
export interface InlineElementDef<TName extends string = string, TProps extends InstanceValues = InstanceValues> {
	readonly kind: "inlineElementDef";
	readonly token: symbol;
	readonly name: TName;
	readonly spec: InlineElementSpec;
	readonly __props?: TProps;
}
export declare function defineInlineElement<TName extends string, TProps extends Readonly<Record<string, PropertySpec>>>(name: TName, spec: InlineElementSpec<TProps>): InlineElementDef<TName, InferredProps<TProps>>;
interface LocalDomainTypeSpec<TProps extends Readonly<Record<string, PropertySpec>> = Readonly<Record<string, PropertySpec>>> {
	readonly properties?: TProps;
	readonly singleEntry?: boolean;
	readonly compositeKey?: readonly KnownNames<NoInfer<TProps>>[];
	readonly sort?: SortSpec<KnownNames<NoInfer<TProps>>>;
	readonly localizedDisplay?: LocalizedDisplaySnapshotDto;
	readonly localizedProperties?: Partial<Readonly<Record<KnownNames<NoInfer<TProps>> | "id", LocalizedDisplaySnapshotDto>>>;
	readonly delegatedActions?: Readonly<Record<string, DelegatedActionDef>>;
}
export interface LocalDomainTypeDef<TName extends string = string, TProps extends InstanceValues = InstanceValues> {
	readonly kind: "localDomainType";
	readonly name: TName;
	readonly spec: LocalDomainTypeSpec;
	readonly __props?: TProps;
}
export declare function defineDomainType<TName extends string, TProps extends Readonly<Record<string, PropertySpec>> = Readonly<Record<string, never>>>(name: TName, spec?: LocalDomainTypeSpec<TProps>): LocalDomainTypeDef<TName, InferredProps<TProps>>;
type OverlayCompositeKeySpec<TName extends string = string> = {
	readonly kind: "inherit";
} | {
	readonly kind: "suppress";
} | {
	readonly kind: "override";
	readonly members: readonly TName[];
};
type OverlayActionPropertyTransformsSpec<TName extends string = string> = readonly OverlayActionPropertyTransformDef<TName>[] | ((prop: (propertyName: TName) => DomainPropertyArgumentSourceDef<TName>) => readonly OverlayActionPropertyTransformDef<TName>[]);
interface OverlayDomainTypeSpec<TProps extends Readonly<Record<string, PropertySpec>> = Readonly<Record<string, PropertySpec>>, TName extends string = string> {
	readonly properties?: TProps;
	readonly sort?: SortSpec<TName>;
	readonly compositeKey?: OverlayCompositeKeySpec<TName>;
	readonly renamedInheritedProperties?: Readonly<Record<string, string>>;
	/**
	 * The entries, or a function of `prop` that returns them. `prop("x")` is the transform argument that reads property `x`; a
	 * stale name fails on its own literal, where one inside `dep.transformCall(...)` arguments otherwise fails on the entry.
	 * Other mistakes in the function's entries fail on this field, since the field is optional.
	 */
	readonly actionPropertyTransforms?: OverlayActionPropertyTransformsSpec<TName>;
	readonly localizedDisplay?: LocalizedDisplaySnapshotDto;
	/** Labels the overlay's added properties and its id; inherited ones keep the labels their source gives. */
	readonly localizedProperties?: Partial<Readonly<Record<KnownNames<NoInfer<TProps>> | "id", LocalizedDisplaySnapshotDto>>>;
	readonly delegatedActions?: Readonly<Record<string, DelegatedActionDef>>;
}
export interface OverlayDomainTypeDef<TName extends string = string, TProps extends InstanceValues = InstanceValues, TPublished extends InstanceValues = InstanceValues> {
	readonly kind: "overlayDomainType";
	readonly name: TName;
	readonly source: DependencyOverlayOptions;
	readonly spec: OverlayDomainTypeSpec;
	readonly __props?: TProps;
	readonly __published?: TPublished;
}
export declare function defineOverlayDomainType<TName extends string, TOptions extends DependencyOverlayOptions, TProps extends Readonly<Record<string, PropertySpec>> = Readonly<Record<string, never>>>(name: TName, source: TOptions, spec?: OverlayDomainTypeSpec<TProps, KnownNames<NoInfer<TProps>> | KnownNames<PublishedProps<TOptions>> | "id" | PropertyIdText>): OverlayDomainTypeDef<TName, InferredProps<TProps>, PublishedProps<TOptions>>;
export type DomainTypeDef<TName extends string = string, TProps extends InstanceValues = InstanceValues, TPublished extends InstanceValues = InstanceValues> = LocalDomainTypeDef<TName, TProps> | OverlayDomainTypeDef<TName, TProps, TPublished>;
type DomainTypeTarget = DomainTypeDef | DependencyDomainTypeRef;
type LazyDomainTypeTarget = DomainTypeTarget | (() => DomainTypeTarget);
export interface InlineElementReference {
	readonly kind: "inlineElementReference";
	readonly host: LazyDomainTypeTarget;
	readonly propertyPath: readonly [
		string,
		...string[]
	];
}
export declare function inlineElementOf(host: LazyDomainTypeTarget, firstProperty: string, ...nestedProperties: readonly string[]): InlineElementReference;
type MountTarget = LazyDomainTypeTarget | InlineElementReference;
type UiLiteralValue = string | number | boolean | null;
type UiTemplateText = string | LocalizedStringValue;
type UiImageMode = UiImageModeSnapshotDto;
type UiTableBandEdge = "lower" | "upper";
/**
 * `TName` is the property names a source may read from the component's row. Each helper takes it from where its result goes
 * (its parameters, or the values of a record parameter, are `NoInfer`), so `defineUiComponent`'s target passes its names down to `UiSource.prop(...)`, and a stale
 * name fails on its own literal. A helper whose result goes nowhere typed names no property.
 */
export type UiPropertySourceSpec<TName extends string = string> = {
	readonly kind: "property";
	readonly propertyName: TName;
} | {
	readonly kind: "inheritedProperty";
	readonly propertyId: string;
};
type UiTableBandRef = {
	readonly by: "target";
	readonly sourceType: LazyDomainTypeTarget;
	readonly tablePropertyName: string;
} | {
	readonly by: "id";
	readonly sourceDomainTypeId: string;
	readonly tablePropertyId: string;
};
type UiTableBandSourceSpec<TName extends string = string> = {
	readonly kind: "tableBand";
	readonly table: UiTableBandRef;
	readonly position: UiPropertySourceSpec<TName>;
	readonly edge: UiTableBandEdge;
};
export type UiValueSourceSpec<TName extends string = string> = UiPropertySourceSpec<TName> | {
	readonly kind: "literal";
	readonly value: UiLiteralValue;
};
interface UiForeignRowSourceSpec {
	readonly kind: "foreignRow";
	readonly target: LazyDomainTypeTarget;
	readonly rowId: string;
	readonly rowPropertyName: string;
}
type UiConditionOperandSpec<TName extends string = string> = UiValueSourceSpec<TName> | UiForeignRowSourceSpec;
type UiGaugeBoundSourceSpec<TName extends string = string> = UiValueSourceSpec<TName> | UiTableBandSourceSpec<TName>;
export type UiConditionSpec<TName extends string = string> = {
	readonly kind: "truthy";
	readonly source: UiConditionOperandSpec<TName>;
} | {
	readonly kind: "comparison";
	readonly operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte";
	readonly lhs: UiConditionOperandSpec<TName>;
	readonly rhs: UiConditionOperandSpec<TName>;
} | {
	readonly kind: "and";
	readonly children: readonly UiConditionSpec<TName>[];
} | {
	readonly kind: "or";
	readonly children: readonly UiConditionSpec<TName>[];
} | {
	readonly kind: "not";
	readonly child: UiConditionSpec<TName>;
} | {
	readonly kind: "rowElement";
	readonly sourceTarget: MountTarget;
	readonly list: {
		readonly by: "name";
		readonly listPropertyName: string;
	} | {
		readonly by: "id";
		readonly propertyId: string;
	};
};
interface UiItemOptions {
	readonly name?: string;
	readonly description?: string;
}
export type UiItemSpec<TName extends string = string> = ({
	readonly kind: "label";
	readonly componentClassName: string;
	readonly source: UiValueSourceSpec<TName>;
	readonly fallbackText?: string;
} & UiItemOptions) | ({
	readonly kind: "value";
	readonly componentClassName: string;
	readonly source: UiPropertySourceSpec<TName>;
} & UiItemOptions) | ({
	readonly kind: "countdown";
	readonly componentClassName: string;
	readonly source: UiPropertySourceSpec<TName>;
	readonly fallbackText?: string;
	readonly invalidateAtZero?: boolean;
} & UiItemOptions) | ({
	readonly kind: "image";
	readonly componentClassName: string;
	readonly source: UiValueSourceSpec<TName>;
	readonly imageMode: UiImageMode;
	readonly fallback?: string;
} & UiItemOptions) | ({
	readonly kind: "gauge";
	readonly componentClassName: string;
	readonly current: UiValueSourceSpec<TName>;
	readonly max: UiGaugeBoundSourceSpec<TName>;
	readonly min?: UiGaugeBoundSourceSpec<TName>;
	readonly clamp?: boolean;
} & UiItemOptions) | ({
	readonly kind: "buttonAction";
	readonly componentClassName: string;
	readonly methodName: string;
	readonly arguments?: Readonly<Record<string, UiValueSourceSpec<TName>>>;
} & UiItemOptions) | ({
	readonly kind: "activeToggle" | "interactable";
	readonly componentClassName: string;
	readonly condition: UiConditionSpec<TName>;
} & UiItemOptions) | ({
	readonly kind: "templateLabel";
	readonly componentClassName: string;
	readonly template: UiTemplateText;
	readonly sources: Readonly<Record<string, UiValueSourceSpec<TName>>>;
	readonly fallbackText?: string;
} & UiItemOptions);
export declare const UiSource: {
	readonly prop: <TName extends string = never>(propertyName: NoInfer<TName>) => UiPropertySourceSpec<TName>;
	readonly inheritedProp: (propertyId: string) => Extract<UiPropertySourceSpec<never>, {
		readonly kind: "inheritedProperty";
	}>;
	readonly lit: (value: UiLiteralValue) => UiValueSourceSpec<never>;
	readonly rowProp: typeof rowProp;
	readonly bandLower: <TName extends string = never>(sourceType: LazyDomainTypeTarget, tablePropertyName: string, position: NoInfer<UiPropertySourceSpec<TName>>) => UiTableBandSourceSpec<TName>;
	readonly bandUpper: <TName extends string = never>(sourceType: LazyDomainTypeTarget, tablePropertyName: string, position: NoInfer<UiPropertySourceSpec<TName>>) => UiTableBandSourceSpec<TName>;
	readonly bandLowerById: <TName extends string = never>(sourceDomainTypeId: string, tablePropertyId: string, position: NoInfer<UiPropertySourceSpec<TName>>) => UiTableBandSourceSpec<TName>;
	readonly bandUpperById: <TName extends string = never>(sourceDomainTypeId: string, tablePropertyId: string, position: NoInfer<UiPropertySourceSpec<TName>>) => UiTableBandSourceSpec<TName>;
};
export declare const UiCond: {
	readonly truthy: <TName extends string = never>(source: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly eq: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly neq: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly gt: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly gte: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly lt: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly lte: <TName extends string = never>(lhs: NoInfer<UiConditionOperandSpec<TName>>, rhs: NoInfer<UiConditionOperandSpec<TName>>) => UiConditionSpec<TName>;
	readonly and: <TName extends string = never>(...children: NoInfer<readonly UiConditionSpec<TName>[]>) => UiConditionSpec<TName>;
	readonly or: <TName extends string = never>(...children: NoInfer<readonly UiConditionSpec<TName>[]>) => UiConditionSpec<TName>;
	readonly not: <TName extends string = never>(child: NoInfer<UiConditionSpec<TName>>) => UiConditionSpec<TName>;
	readonly rowElement: (sourceTarget: MountTarget, list: string | Extract<UiPropertySourceSpec, {
		readonly kind: "inheritedProperty";
	}>) => UiConditionSpec<never>;
};
export declare const UiItem: {
	readonly label: <TName extends string = never>(componentClassName: string, source: NoInfer<UiValueSourceSpec<TName>>, options?: UiItemOptions & {
		readonly fallbackText?: string;
	}) => UiItemSpec<TName>;
	readonly value: <TName extends string = never>(componentClassName: string, source: NoInfer<UiPropertySourceSpec<TName>>, options?: UiItemOptions) => UiItemSpec<TName>;
	readonly countdown: <TName extends string = never>(componentClassName: string, source: NoInfer<UiPropertySourceSpec<TName>>, options?: UiItemOptions & {
		readonly fallbackText?: string;
		readonly invalidateAtZero?: boolean;
	}) => UiItemSpec<TName>;
	readonly image: <TName extends string = never>(componentClassName: string, source: NoInfer<UiValueSourceSpec<TName>>, imageMode: UiImageMode, options?: UiItemOptions & {
		readonly fallback?: string;
	}) => UiItemSpec<TName>;
	readonly gauge: <TName extends string = never>(componentClassName: string, current: NoInfer<UiValueSourceSpec<TName>>, max: NoInfer<UiGaugeBoundSourceSpec<TName>>, options?: UiItemOptions & {
		readonly clamp?: boolean;
		readonly min?: NoInfer<UiGaugeBoundSourceSpec<TName>>;
	}) => UiItemSpec<TName>;
	readonly buttonAction: <TName extends string = never>(componentClassName: string, methodName: string, args?: Readonly<Record<string, NoInfer<UiValueSourceSpec<TName>>>>, options?: UiItemOptions) => UiItemSpec<TName>;
	readonly activeToggle: <TName extends string = never>(componentClassName: string, condition: NoInfer<UiConditionSpec<TName>>, options?: UiItemOptions) => UiItemSpec<TName>;
	readonly interactable: <TName extends string = never>(componentClassName: string, condition: NoInfer<UiConditionSpec<TName>>, options?: UiItemOptions) => UiItemSpec<TName>;
	readonly templateLabel: <TName extends string = never>(componentClassName: string, template: UiTemplateText, sources: Readonly<Record<string, NoInfer<UiValueSourceSpec<TName>>>>, options?: UiItemOptions & {
		readonly fallbackText?: string;
	}) => UiItemSpec<TName>;
};
declare function rowProp<TTarget extends LazyDomainTypeTarget>(target: TTarget, rowId: string, propertyName: PropertyNameOf<TTarget>): UiForeignRowSourceSpec;
export interface AuthoredInstanceSpec {
	readonly kind: "authoredInstance";
	readonly type: DomainTypeTarget;
	readonly id: string;
	readonly values: InstanceValues;
}
type InstanceValuesOf<T> = T extends LocalDomainTypeDef<string, infer TProps> ? TProps : T extends OverlayDomainTypeDef<string, infer TProps, infer TPublished> ? NamedValues<TProps> & NamedValues<TPublished> & ValuesById : T extends DependencyDomainTypeRef<infer TPublished> ? {
	readonly [K in keyof TPublished & string]?: FileDomainPropertyValueDto;
} & ValuesById : never;
type NamedValues<T> = [
	KnownNames<T>
] extends [
	never
] ? unknown : T;
type ValuesById = {
	readonly [id: PropertyIdText]: FileDomainPropertyValueDto | undefined;
};
export declare function instance<T extends DomainTypeTarget>(type: T, id: string, values: InstanceValuesOf<T>): AuthoredInstanceSpec;
export interface OverlayInstanceSpec {
	readonly kind: "overlayInstance";
	readonly type: OverlayDomainTypeDef | DependencyDomainTypeRef;
	readonly sourceInstanceId: string;
	readonly overrides?: InstanceValues;
	readonly suppressed?: boolean;
}
export declare function overlayInstance<T extends OverlayDomainTypeDef | DependencyDomainTypeRef>(type: T, sourceInstanceId: string, options?: {
	readonly overrides?: Partial<InstanceValuesOf<T>>;
	readonly suppressed?: boolean;
}): OverlayInstanceSpec;
type NamespaceServiceName = {
	[S in Gs2ServiceName]: "Namespace" extends ModelNameOf<S> ? S : never;
}[Gs2ServiceName];
/** A namespace a dependency publishes, as `dependencyPackage(surface).namespace(...)` returns it. */
export interface DependencyNamespaceRef<S extends NamespaceServiceName = NamespaceServiceName> {
	readonly kind: "dependencyNamespace";
	readonly packageId: string;
	readonly resourceId: string;
	readonly service: S;
}
type NamespaceSettings<S extends NamespaceServiceName> = FixedBindingRecord<ModelSchemaOf<S, "Namespace" & ModelNameOf<S>>>;
export interface MasterDataOverrideDef {
	readonly kind: "masterDataOverrideDef";
	readonly target: DependencyNamespaceRef;
	readonly settings: UntypedBindingRecord;
}
/**
 * Gives settings of a dependency's namespace values of this package's own; every setting left out stays as the dependency
 * declares it. List it in `definePackage({ masterDataOverrides })`.
 */
export declare function overrideNamespace<S extends NamespaceServiceName>(target: DependencyNamespaceRef<S>, settings: NamespaceSettings<S>): MasterDataOverrideDef;
interface CodeTemplateSnapshotDto {
	readonly outputFileName: string;
	readonly templateSource: string;
}
interface UiComponentSpec<TName extends string = string> {
	readonly items: readonly UiItemSpec<TName>[];
}
export interface UiComponentDef {
	readonly kind: "uiComponentDef";
	readonly target: MountTarget;
	readonly spec: UiComponentSpec;
}
/** `UiSource.prop(...)` names in `spec` must be properties of `target`. */
export declare function defineUiComponent<TTarget extends MountTarget>(target: TTarget, spec: UiComponentSpec<PropertyNameOf<TTarget>>): UiComponentDef;
interface PackageDelegatedActionSpec {
	readonly target: DomainTypeTarget;
	readonly methodName: string;
	readonly action: DelegatedActionDef;
}
export interface PackageSpec {
	readonly id: string;
	readonly version: string;
	readonly display?: LocalizedDisplaySnapshotDto;
	readonly dependencies?: Readonly<Record<string, string>>;
	readonly domainTypes?: readonly DomainTypeDef[];
	readonly instances?: readonly AuthoredInstanceSpec[];
	readonly overlayInstances?: readonly OverlayInstanceSpec[];
	readonly delegatedActions?: readonly PackageDelegatedActionSpec[];
	readonly masterDataResources?: readonly MasterDataResourceDef[];
	/** Settings this package gives the namespaces of its dependencies, made with `overrideNamespace`. */
	readonly masterDataOverrides?: readonly MasterDataOverrideDef[];
	readonly userDataResources?: readonly UserDataResourceDef[];
	readonly actionTransforms?: readonly ActionTransformDef[];
	readonly uiComponents?: readonly UiComponentDef[];
	readonly codeTemplates?: readonly CodeTemplateSnapshotDto[];
	/**
	 * Markdown telling an author how to use the package, such as a `USAGE.md` beside the DSL imported with `?raw`. The package
	 * ships it as `usage.md`, and `dsl surfaces` writes it beside the package's surface.
	 */
	readonly usageNotes?: string;
}
/** A value `luaLiteral` writes: text, a finite number, a boolean, `null` (Lua's `nil`), a list or a plain object of these. */
export type LuaValue = string | number | boolean | null | readonly LuaValue[] | {
	readonly [key: string]: LuaValue;
};
export interface LuaScriptOptions {
	/** `local <name> = <luaLiteral(value)>` lines at the top of the script, in this order. Each name must be a Lua name. */
	readonly constants?: {
		readonly [name: string]: LuaValue;
	};
	/** Shared Lua (such as `?raw` imports of `.lua` files), after the constants, in this order. */
	readonly libs?: readonly string[];
	/** The script's own Lua, after the libs. */
	readonly body: string;
	/**
	 * Markers in the libs and the body, each replaced by the Lua text it maps to (write a value with `luaLiteral`). Each marker
	 * must occur exactly once in the libs and the body together.
	 */
	readonly replace?: {
		readonly [marker: string]: string;
	};
}
/**
 * `value` as a Lua literal: a string in single quotes with its quotes, backslashes and control characters escaped, a number,
 * `true`/`false`, `nil`, or a table. An object's keys become `name = ...`, or `['key'] = ...` when the key is no Lua name
 * (a key such as `"1"` stays a string). Throws on what Lua cannot hold as written: `undefined`, a number that is not finite,
 * `null` in a list (Lua's `ipairs` and `#` stop at it), an object that is not plain, a table that contains itself, and a lone
 * UTF-16 surrogate.
 */
export declare function luaLiteral(value: LuaValue): string;
/**
 * The script made of `constants` (as `local` lines), then `libs`, then `body`, with each marker of `replace` replaced. The
 * parts are joined with line breaks. Throws when a constant's name is no Lua name or a marker does not occur exactly once.
 */
export declare function luaScript(options: LuaScriptOptions): string;
interface ScriptSettingShape {
	readonly triggerScriptId?: string;
	readonly doneTriggerTargetType?: string;
	readonly doneTriggerScriptId?: string;
	readonly doneTriggerQueueNamespaceId?: string;
}
/** Admit asynchronous script fields only for gs2_script so other targets cannot carry inapplicable script settings. */
export type ScriptSettingOptions = {
	readonly triggerScriptId?: string;
} & ({
	readonly doneTriggerTargetType?: "none" | "aws";
} | {
	readonly doneTriggerTargetType: "gs2_script";
	readonly doneTriggerScriptId: string;
	readonly doneTriggerQueueNamespaceId?: string;
});
/** Leave region and owner as placeholders so deployment supplies environment-specific coordinates. */
export declare function scriptGrn(namespaceName: string, scriptName: string): string;
/** Bind omitted fields explicitly too, so callers get a complete settings block without repeating null bindings. */
export declare function scriptSetting(options?: ScriptSettingOptions): Required<FixedBindingRecord<ScriptSettingShape>>;
/**
 * The items under the development profile and none under the release profile, for the elements a game needs only while it
 * is developed, such as a debug grant or an overlay that accepts fake receipts. Spread it into any list of
 * `definePackage({ ... })`: `instances: [...rows, ...developmentOnly([debugRow])]`.
 */
export declare function developmentOnly<T>(items: readonly T[]): readonly T[];
/** The value of the profile the package is built with, such as a sign-in setting that differs in the released game. */
export declare function byProfile<T>(values: {
	readonly development: T;
	readonly release: T;
}): T;
type TypeNames<S extends DependencySurface> = keyof S["types"] & string;
type PublishedPropertiesOf<T> = Readonly<Record<PropertyNames<T>, string>>;
type DelegatedActionNames<T> = T extends {
	readonly delegatedActions?: infer A;
} ? [
	A
] extends [
	undefined
] ? never : keyof NonNullable<A> & string : never;
type PropertyNames<T> = T extends {
	readonly properties: infer P;
} ? keyof P & string : never;
type TransformParameters<S, N extends string> = "actionTransformSignatures" extends keyof S ? NonNullable<S[keyof S & "actionTransformSignatures"]> extends Readonly<Record<N, {
	readonly parameters: infer P;
}>> ? P : never : never;
type TransformParameterNames<S, N extends string> = Extract<keyof TransformParameters<S, N>, string>;
type TransformArguments<S, N extends string, K extends string, TSource> = ([
	TransformParameters<S, N>
] extends [
	never
] ? never : unknown) & ([
	TransformParameterNames<S, N>
] extends [
	never
] ? {
	readonly [name: string]: never;
} : unknown) & {
	readonly [Key in K]?: TSource;
};
type NamespaceServices<S> = "namespaces" extends keyof S ? keyof NonNullable<S[keyof S & "namespaces"]> & NamespaceServiceName : never;
type InlineListNames<T> = T extends {
	readonly inlineSchemas?: infer L;
} ? [
	L
] extends [
	undefined
] ? never : keyof NonNullable<L> & string : never;
interface DependencyPackage<S extends DependencySurface> {
	readonly packageId: S["packageId"];
	/** Inherit singleEntry from the source so an authored overlay cannot restate it inconsistently. */
	overlay<K extends TypeNames<S>>(typeName: K): DependencyOverlayOptions<PublishedPropertiesOf<S["types"][K]>>;
	type<K extends TypeNames<S>>(typeName: K): DependencyDomainTypeRef<PublishedPropertiesOf<S["types"][K]>>;
	/** Return the declaring id for direct references; canonical row identity is carried by type().source.canonicalType.domainTypeId. */
	typeId(typeName: TypeNames<S>): string;
	/** Usable wherever a name of the type is, and as a row value key. */
	propertyId<K extends TypeNames<S>>(typeName: K, propertyName: PropertyNames<S["types"][K]>): PropertyIdText;
	/** Resolve the published action coordinates instead of fabricating one for an unknown method. */
	delegatedActionTarget<K extends TypeNames<S>>(typeName: K, methodName: DelegatedActionNames<S["types"][K]>): DelegatedActionTarget;
	resourceId(key: keyof S["masterDataResources"] & string): string;
	/** A namespace of the dependency for `overrideNamespace`; `name` is needed only when it has several of the service. */
	namespace<K extends NamespaceServices<S>>(service: K, name?: string): DependencyNamespaceRef<K>;
	transformId(name: keyof S["actionTransforms"] & string): string;
	/**
	 * Arguments are keyed by parameter name. An unknown name or a missing required parameter throws with the published
	 * parameters; with an imported surface, an unknown name also fails to compile.
	 */
	transformCall<N extends keyof S["actionTransforms"] & string, K extends TransformParameterNames<S, N>, TName extends string = never>(name: N, args: TransformArguments<S, N, K, DomainTypeTransformArgumentSourceDef<TName>>): TransformCall<NoInfer<TName>>;
	/** The same call as an action program, for `actionProgram` of an action model entry. */
	transformProgram<N extends keyof S["actionTransforms"] & string, K extends TransformParameterNames<S, N>>(name: N, args: TransformArguments<S, N, K, TransformArgumentSourceSpec>): ActionProgramInput;
	elementPropertyId<K extends TypeNames<S>>(typeName: K, propertyPath: readonly [
		string,
		...string[]
	], propertyName: string): PropertyIdText;
	inlineElements<K extends TypeNames<S>>(typeName: K, listPropertyName: InlineListNames<S["types"][K]>, elements: readonly Readonly<Record<string, FileDomainPropertyValueDto>>[]): readonly Readonly<Record<string, FileDomainPropertyValueDto>>[];
}
export declare function dependencyPackage<S extends DependencySurface>(surface: S): DependencyPackage<S>;
export declare const GS2: {
	readonly account: {
		readonly Namespace: {
			readonly service: "account";
			readonly modelName: "Namespace";
		};
		readonly Account: {
			readonly service: "account";
			readonly modelName: "Account";
		};
		readonly TakeOver: {
			readonly service: "account";
			readonly modelName: "TakeOver";
		};
		readonly PlatformId: {
			readonly service: "account";
			readonly modelName: "PlatformId";
		};
		readonly DataOwner: {
			readonly service: "account";
			readonly modelName: "DataOwner";
		};
		readonly RevocationResult: {
			readonly service: "account";
			readonly modelName: "RevocationResult";
		};
		readonly TakeOverTypeModel: {
			readonly service: "account";
			readonly modelName: "TakeOverTypeModel";
		};
		readonly OpenIdConnectSetting: {
			readonly service: "account";
			readonly modelName: "OpenIdConnectSetting";
		};
		readonly IssuedCodeSetting: {
			readonly service: "account";
			readonly modelName: "IssuedCodeSetting";
		};
		readonly ScopeValue: {
			readonly service: "account";
			readonly modelName: "ScopeValue";
		};
		readonly PlatformUser: {
			readonly service: "account";
			readonly modelName: "PlatformUser";
		};
		readonly BanStatus: {
			readonly service: "account";
			readonly modelName: "BanStatus";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "account";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "account";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "account";
			readonly modelName: "LogSetting";
		};
		readonly AccountDeletionSetting: {
			readonly service: "account";
			readonly modelName: "AccountDeletionSetting";
		};
		readonly RevocationSetting: {
			readonly service: "account";
			readonly modelName: "RevocationSetting";
		};
		readonly TransactionSetting: {
			readonly service: "account";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "account";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly adReward: {
		readonly Namespace: {
			readonly service: "adReward";
			readonly modelName: "Namespace";
		};
		readonly Point: {
			readonly service: "adReward";
			readonly modelName: "Point";
		};
		readonly AdMob: {
			readonly service: "adReward";
			readonly modelName: "AdMob";
		};
		readonly UnityAd: {
			readonly service: "adReward";
			readonly modelName: "UnityAd";
		};
		readonly AppLovinMax: {
			readonly service: "adReward";
			readonly modelName: "AppLovinMax";
		};
		readonly ScriptSetting: {
			readonly service: "adReward";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "adReward";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "adReward";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "adReward";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "adReward";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "adReward";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "adReward";
			readonly modelName: "AcquireAction";
		};
	};
	readonly auth: {
		readonly AccessToken: {
			readonly service: "auth";
			readonly modelName: "AccessToken";
		};
	};
	readonly buff: {
		readonly Namespace: {
			readonly service: "buff";
			readonly modelName: "Namespace";
		};
		readonly BuffTargetModel: {
			readonly service: "buff";
			readonly modelName: "BuffTargetModel";
		};
		readonly BuffTargetAction: {
			readonly service: "buff";
			readonly modelName: "BuffTargetAction";
		};
		readonly BuffTargetGrn: {
			readonly service: "buff";
			readonly modelName: "BuffTargetGrn";
		};
		readonly BuffEntryModel: {
			readonly service: "buff";
			readonly modelName: "BuffEntryModel";
		};
		readonly OverrideBuffRate: {
			readonly service: "buff";
			readonly modelName: "OverrideBuffRate";
		};
		readonly ScriptSetting: {
			readonly service: "buff";
			readonly modelName: "ScriptSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "buff";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "buff";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "buff";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "buff";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly chat: {
		readonly Namespace: {
			readonly service: "chat";
			readonly modelName: "Namespace";
		};
		readonly Room: {
			readonly service: "chat";
			readonly modelName: "Room";
		};
		readonly Message: {
			readonly service: "chat";
			readonly modelName: "Message";
		};
		readonly Subscribe: {
			readonly service: "chat";
			readonly modelName: "Subscribe";
		};
		readonly PostBan: {
			readonly service: "chat";
			readonly modelName: "PostBan";
		};
		readonly CategoryModel: {
			readonly service: "chat";
			readonly modelName: "CategoryModel";
		};
		readonly NotificationType: {
			readonly service: "chat";
			readonly modelName: "NotificationType";
		};
		readonly TimeSpan: {
			readonly service: "chat";
			readonly modelName: "TimeSpan";
		};
		readonly ScriptSetting: {
			readonly service: "chat";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "chat";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "chat";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "chat";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "chat";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "chat";
			readonly modelName: "TransactionSettingV2";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "chat";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly VerifyAction: {
			readonly service: "chat";
			readonly modelName: "VerifyAction";
		};
	};
	readonly datastore: {
		readonly Namespace: {
			readonly service: "datastore";
			readonly modelName: "Namespace";
		};
		readonly ScriptSetting: {
			readonly service: "datastore";
			readonly modelName: "ScriptSetting";
		};
		readonly DataObject: {
			readonly service: "datastore";
			readonly modelName: "DataObject";
		};
		readonly DataObjectHistory: {
			readonly service: "datastore";
			readonly modelName: "DataObjectHistory";
		};
		readonly LogSetting: {
			readonly service: "datastore";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "datastore";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "datastore";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly deploy: {
		readonly Stack: {
			readonly service: "deploy";
			readonly modelName: "Stack";
		};
		readonly Resource: {
			readonly service: "deploy";
			readonly modelName: "Resource";
		};
		readonly Event: {
			readonly service: "deploy";
			readonly modelName: "Event";
		};
		readonly Output: {
			readonly service: "deploy";
			readonly modelName: "Output";
		};
		readonly OutputField: {
			readonly service: "deploy";
			readonly modelName: "OutputField";
		};
		readonly ChangeSet: {
			readonly service: "deploy";
			readonly modelName: "ChangeSet";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "deploy";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly StackParameter: {
			readonly service: "deploy";
			readonly modelName: "StackParameter";
		};
	};
	readonly dictionary: {
		readonly Namespace: {
			readonly service: "dictionary";
			readonly modelName: "Namespace";
		};
		readonly EntryModel: {
			readonly service: "dictionary";
			readonly modelName: "EntryModel";
		};
		readonly Entry: {
			readonly service: "dictionary";
			readonly modelName: "Entry";
		};
		readonly Like: {
			readonly service: "dictionary";
			readonly modelName: "Like";
		};
		readonly Config: {
			readonly service: "dictionary";
			readonly modelName: "Config";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "dictionary";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "dictionary";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "dictionary";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "dictionary";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "dictionary";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "dictionary";
			readonly modelName: "AcquireAction";
		};
	};
	readonly distributor: {
		readonly Namespace: {
			readonly service: "distributor";
			readonly modelName: "Namespace";
		};
		readonly DistributorModel: {
			readonly service: "distributor";
			readonly modelName: "DistributorModel";
		};
		readonly StampSheetResult: {
			readonly service: "distributor";
			readonly modelName: "StampSheetResult";
		};
		readonly BatchRequestPayload: {
			readonly service: "distributor";
			readonly modelName: "BatchRequestPayload";
		};
		readonly BatchResultPayload: {
			readonly service: "distributor";
			readonly modelName: "BatchResultPayload";
		};
		readonly UserDataEntry: {
			readonly service: "distributor";
			readonly modelName: "UserDataEntry";
		};
		readonly MasterDataEntry: {
			readonly service: "distributor";
			readonly modelName: "MasterDataEntry";
		};
		readonly MasterDataTarget: {
			readonly service: "distributor";
			readonly modelName: "MasterDataTarget";
		};
		readonly AcquireAction: {
			readonly service: "distributor";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "distributor";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "distributor";
			readonly modelName: "VerifyAction";
		};
		readonly TransactionResult: {
			readonly service: "distributor";
			readonly modelName: "TransactionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "distributor";
			readonly modelName: "AcquireActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "distributor";
			readonly modelName: "ConsumeActionResult";
		};
		readonly VerifyActionResult: {
			readonly service: "distributor";
			readonly modelName: "VerifyActionResult";
		};
		readonly Config: {
			readonly service: "distributor";
			readonly modelName: "Config";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "distributor";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly DistributeResource: {
			readonly service: "distributor";
			readonly modelName: "DistributeResource";
		};
		readonly LogSetting: {
			readonly service: "distributor";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "distributor";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "distributor";
			readonly modelName: "TransactionSettingV2";
		};
		readonly NotificationSetting: {
			readonly service: "distributor";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "distributor";
			readonly modelName: "MobileNotificationMessage";
		};
	};
	readonly enchant: {
		readonly Namespace: {
			readonly service: "enchant";
			readonly modelName: "Namespace";
		};
		readonly BalanceParameterModel: {
			readonly service: "enchant";
			readonly modelName: "BalanceParameterModel";
		};
		readonly RarityParameterModel: {
			readonly service: "enchant";
			readonly modelName: "RarityParameterModel";
		};
		readonly BalanceParameterStatus: {
			readonly service: "enchant";
			readonly modelName: "BalanceParameterStatus";
		};
		readonly RarityParameterStatus: {
			readonly service: "enchant";
			readonly modelName: "RarityParameterStatus";
		};
		readonly BalanceParameterValueModel: {
			readonly service: "enchant";
			readonly modelName: "BalanceParameterValueModel";
		};
		readonly RarityParameterCountModel: {
			readonly service: "enchant";
			readonly modelName: "RarityParameterCountModel";
		};
		readonly RarityParameterValueModel: {
			readonly service: "enchant";
			readonly modelName: "RarityParameterValueModel";
		};
		readonly BalanceParameterValue: {
			readonly service: "enchant";
			readonly modelName: "BalanceParameterValue";
		};
		readonly RarityParameterValue: {
			readonly service: "enchant";
			readonly modelName: "RarityParameterValue";
		};
		readonly VerifyActionResult: {
			readonly service: "enchant";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "enchant";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "enchant";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "enchant";
			readonly modelName: "TransactionResult";
		};
		readonly Config: {
			readonly service: "enchant";
			readonly modelName: "Config";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "enchant";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "enchant";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "enchant";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "enchant";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "enchant";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly enhance: {
		readonly Namespace: {
			readonly service: "enhance";
			readonly modelName: "Namespace";
		};
		readonly RateModel: {
			readonly service: "enhance";
			readonly modelName: "RateModel";
		};
		readonly UnleashRateModel: {
			readonly service: "enhance";
			readonly modelName: "UnleashRateModel";
		};
		readonly Progress: {
			readonly service: "enhance";
			readonly modelName: "Progress";
		};
		readonly BonusRate: {
			readonly service: "enhance";
			readonly modelName: "BonusRate";
		};
		readonly Material: {
			readonly service: "enhance";
			readonly modelName: "Material";
		};
		readonly UnleashRateEntryModel: {
			readonly service: "enhance";
			readonly modelName: "UnleashRateEntryModel";
		};
		readonly UnleashRecipe: {
			readonly service: "enhance";
			readonly modelName: "UnleashRecipe";
		};
		readonly UnleashMaterial: {
			readonly service: "enhance";
			readonly modelName: "UnleashMaterial";
		};
		readonly UnleashIndividualMaterialSetting: {
			readonly service: "enhance";
			readonly modelName: "UnleashIndividualMaterialSetting";
		};
		readonly UnleashQuantityMaterialSetting: {
			readonly service: "enhance";
			readonly modelName: "UnleashQuantityMaterialSetting";
		};
		readonly UnleashMaterialSelection: {
			readonly service: "enhance";
			readonly modelName: "UnleashMaterialSelection";
		};
		readonly Config: {
			readonly service: "enhance";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "enhance";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "enhance";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "enhance";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "enhance";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "enhance";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "enhance";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "enhance";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "enhance";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "enhance";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "enhance";
			readonly modelName: "AcquireAction";
		};
	};
	readonly exchange: {
		readonly Namespace: {
			readonly service: "exchange";
			readonly modelName: "Namespace";
		};
		readonly RateModel: {
			readonly service: "exchange";
			readonly modelName: "RateModel";
		};
		readonly IncrementalRateModel: {
			readonly service: "exchange";
			readonly modelName: "IncrementalRateModel";
		};
		readonly Await: {
			readonly service: "exchange";
			readonly modelName: "Await";
		};
		readonly LogCost: {
			readonly service: "exchange";
			readonly modelName: "LogCost";
		};
		readonly LogRate: {
			readonly service: "exchange";
			readonly modelName: "LogRate";
		};
		readonly AcquireAction: {
			readonly service: "exchange";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "exchange";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "exchange";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "exchange";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "exchange";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "exchange";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "exchange";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "exchange";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "exchange";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "exchange";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "exchange";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "exchange";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "exchange";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly experience: {
		readonly Namespace: {
			readonly service: "experience";
			readonly modelName: "Namespace";
		};
		readonly ExperienceModel: {
			readonly service: "experience";
			readonly modelName: "ExperienceModel";
		};
		readonly Threshold: {
			readonly service: "experience";
			readonly modelName: "Threshold";
		};
		readonly AcquireActionRate: {
			readonly service: "experience";
			readonly modelName: "AcquireActionRate";
		};
		readonly LevelSyncSetting: {
			readonly service: "experience";
			readonly modelName: "LevelSyncSetting";
		};
		readonly Status: {
			readonly service: "experience";
			readonly modelName: "Status";
		};
		readonly LevelSync: {
			readonly service: "experience";
			readonly modelName: "LevelSync";
		};
		readonly VerifyActionResult: {
			readonly service: "experience";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "experience";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "experience";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "experience";
			readonly modelName: "TransactionResult";
		};
		readonly AcquireAction: {
			readonly service: "experience";
			readonly modelName: "AcquireAction";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "experience";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "experience";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "experience";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "experience";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "experience";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly formation: {
		readonly Namespace: {
			readonly service: "formation";
			readonly modelName: "Namespace";
		};
		readonly FormModel: {
			readonly service: "formation";
			readonly modelName: "FormModel";
		};
		readonly MoldModel: {
			readonly service: "formation";
			readonly modelName: "MoldModel";
		};
		readonly PropertyFormModel: {
			readonly service: "formation";
			readonly modelName: "PropertyFormModel";
		};
		readonly Mold: {
			readonly service: "formation";
			readonly modelName: "Mold";
		};
		readonly Form: {
			readonly service: "formation";
			readonly modelName: "Form";
		};
		readonly PropertyForm: {
			readonly service: "formation";
			readonly modelName: "PropertyForm";
		};
		readonly Slot: {
			readonly service: "formation";
			readonly modelName: "Slot";
		};
		readonly SlotModel: {
			readonly service: "formation";
			readonly modelName: "SlotModel";
		};
		readonly SlotWithSignature: {
			readonly service: "formation";
			readonly modelName: "SlotWithSignature";
		};
		readonly AcquireAction: {
			readonly service: "formation";
			readonly modelName: "AcquireAction";
		};
		readonly Config: {
			readonly service: "formation";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "formation";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "formation";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "formation";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "formation";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "formation";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "formation";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "formation";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "formation";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "formation";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly friend: {
		readonly Namespace: {
			readonly service: "friend";
			readonly modelName: "Namespace";
		};
		readonly Profile: {
			readonly service: "friend";
			readonly modelName: "Profile";
		};
		readonly Follow: {
			readonly service: "friend";
			readonly modelName: "Follow";
		};
		readonly Friend: {
			readonly service: "friend";
			readonly modelName: "Friend";
		};
		readonly SendBox: {
			readonly service: "friend";
			readonly modelName: "SendBox";
		};
		readonly Inbox: {
			readonly service: "friend";
			readonly modelName: "Inbox";
		};
		readonly BlackList: {
			readonly service: "friend";
			readonly modelName: "BlackList";
		};
		readonly FollowUser: {
			readonly service: "friend";
			readonly modelName: "FollowUser";
		};
		readonly FriendUser: {
			readonly service: "friend";
			readonly modelName: "FriendUser";
		};
		readonly FriendRequest: {
			readonly service: "friend";
			readonly modelName: "FriendRequest";
		};
		readonly SendFriendRequest: {
			readonly service: "friend";
			readonly modelName: "SendFriendRequest";
		};
		readonly ReceiveFriendRequest: {
			readonly service: "friend";
			readonly modelName: "ReceiveFriendRequest";
		};
		readonly PublicProfile: {
			readonly service: "friend";
			readonly modelName: "PublicProfile";
		};
		readonly ScriptSetting: {
			readonly service: "friend";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "friend";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "friend";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "friend";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "friend";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "friend";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly gateway: {
		readonly Namespace: {
			readonly service: "gateway";
			readonly modelName: "Namespace";
		};
		readonly WebSocketSession: {
			readonly service: "gateway";
			readonly modelName: "WebSocketSession";
		};
		readonly FirebaseToken: {
			readonly service: "gateway";
			readonly modelName: "FirebaseToken";
		};
		readonly SendNotificationEntry: {
			readonly service: "gateway";
			readonly modelName: "SendNotificationEntry";
		};
		readonly MobileNotificationMessage: {
			readonly service: "gateway";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "gateway";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "gateway";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "gateway";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly grade: {
		readonly Namespace: {
			readonly service: "grade";
			readonly modelName: "Namespace";
		};
		readonly GradeModel: {
			readonly service: "grade";
			readonly modelName: "GradeModel";
		};
		readonly Status: {
			readonly service: "grade";
			readonly modelName: "Status";
		};
		readonly DefaultGradeModel: {
			readonly service: "grade";
			readonly modelName: "DefaultGradeModel";
		};
		readonly GradeEntryModel: {
			readonly service: "grade";
			readonly modelName: "GradeEntryModel";
		};
		readonly AcquireActionRate: {
			readonly service: "grade";
			readonly modelName: "AcquireActionRate";
		};
		readonly AcquireAction: {
			readonly service: "grade";
			readonly modelName: "AcquireAction";
		};
		readonly VerifyActionResult: {
			readonly service: "grade";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "grade";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "grade";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "grade";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "grade";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "grade";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "grade";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "grade";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "grade";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly guild: {
		readonly Namespace: {
			readonly service: "guild";
			readonly modelName: "Namespace";
		};
		readonly GuildModel: {
			readonly service: "guild";
			readonly modelName: "GuildModel";
		};
		readonly Guild: {
			readonly service: "guild";
			readonly modelName: "Guild";
		};
		readonly JoinedGuild: {
			readonly service: "guild";
			readonly modelName: "JoinedGuild";
		};
		readonly LastGuildMasterActivity: {
			readonly service: "guild";
			readonly modelName: "LastGuildMasterActivity";
		};
		readonly RoleModel: {
			readonly service: "guild";
			readonly modelName: "RoleModel";
		};
		readonly Member: {
			readonly service: "guild";
			readonly modelName: "Member";
		};
		readonly ReceiveMemberRequest: {
			readonly service: "guild";
			readonly modelName: "ReceiveMemberRequest";
		};
		readonly SendMemberRequest: {
			readonly service: "guild";
			readonly modelName: "SendMemberRequest";
		};
		readonly IgnoreUser: {
			readonly service: "guild";
			readonly modelName: "IgnoreUser";
		};
		readonly VerifyActionResult: {
			readonly service: "guild";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "guild";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "guild";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "guild";
			readonly modelName: "TransactionResult";
		};
		readonly TransactionSetting: {
			readonly service: "guild";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "guild";
			readonly modelName: "TransactionSettingV2";
		};
		readonly NotificationSetting: {
			readonly service: "guild";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "guild";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly ScriptSetting: {
			readonly service: "guild";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "guild";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "guild";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly AcquireAction: {
			readonly service: "guild";
			readonly modelName: "AcquireAction";
		};
	};
	readonly idle: {
		readonly Namespace: {
			readonly service: "idle";
			readonly modelName: "Namespace";
		};
		readonly CategoryModel: {
			readonly service: "idle";
			readonly modelName: "CategoryModel";
		};
		readonly Status: {
			readonly service: "idle";
			readonly modelName: "Status";
		};
		readonly VerifyActionResult: {
			readonly service: "idle";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "idle";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "idle";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "idle";
			readonly modelName: "TransactionResult";
		};
		readonly Config: {
			readonly service: "idle";
			readonly modelName: "Config";
		};
		readonly AcquireAction: {
			readonly service: "idle";
			readonly modelName: "AcquireAction";
		};
		readonly AcquireActionList: {
			readonly service: "idle";
			readonly modelName: "AcquireActionList";
		};
		readonly TransactionSetting: {
			readonly service: "idle";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "idle";
			readonly modelName: "TransactionSettingV2";
		};
		readonly ScriptSetting: {
			readonly service: "idle";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "idle";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "idle";
			readonly modelName: "GitHubCheckoutSetting";
		};
	};
	readonly inbox: {
		readonly Namespace: {
			readonly service: "inbox";
			readonly modelName: "Namespace";
		};
		readonly Message: {
			readonly service: "inbox";
			readonly modelName: "Message";
		};
		readonly GlobalMessage: {
			readonly service: "inbox";
			readonly modelName: "GlobalMessage";
		};
		readonly Received: {
			readonly service: "inbox";
			readonly modelName: "Received";
		};
		readonly TimeSpan: {
			readonly service: "inbox";
			readonly modelName: "TimeSpan";
		};
		readonly AcquireAction: {
			readonly service: "inbox";
			readonly modelName: "AcquireAction";
		};
		readonly VerifyAction: {
			readonly service: "inbox";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "inbox";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "inbox";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "inbox";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "inbox";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "inbox";
			readonly modelName: "TransactionResult";
		};
		readonly ScriptSetting: {
			readonly service: "inbox";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "inbox";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "inbox";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "inbox";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "inbox";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "inbox";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "inbox";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly inventory: {
		readonly Namespace: {
			readonly service: "inventory";
			readonly modelName: "Namespace";
		};
		readonly InventoryModel: {
			readonly service: "inventory";
			readonly modelName: "InventoryModel";
		};
		readonly ItemModel: {
			readonly service: "inventory";
			readonly modelName: "ItemModel";
		};
		readonly SimpleInventoryModel: {
			readonly service: "inventory";
			readonly modelName: "SimpleInventoryModel";
		};
		readonly SimpleItemModel: {
			readonly service: "inventory";
			readonly modelName: "SimpleItemModel";
		};
		readonly BigInventoryModel: {
			readonly service: "inventory";
			readonly modelName: "BigInventoryModel";
		};
		readonly BigItemModel: {
			readonly service: "inventory";
			readonly modelName: "BigItemModel";
		};
		readonly Inventory: {
			readonly service: "inventory";
			readonly modelName: "Inventory";
		};
		readonly ItemSet: {
			readonly service: "inventory";
			readonly modelName: "ItemSet";
		};
		readonly ReferenceOf: {
			readonly service: "inventory";
			readonly modelName: "ReferenceOf";
		};
		readonly SimpleInventory: {
			readonly service: "inventory";
			readonly modelName: "SimpleInventory";
		};
		readonly SimpleItem: {
			readonly service: "inventory";
			readonly modelName: "SimpleItem";
		};
		readonly BigInventory: {
			readonly service: "inventory";
			readonly modelName: "BigInventory";
		};
		readonly BigItem: {
			readonly service: "inventory";
			readonly modelName: "BigItem";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "inventory";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "inventory";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "inventory";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "inventory";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "inventory";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireCount: {
			readonly service: "inventory";
			readonly modelName: "AcquireCount";
		};
		readonly ConsumeCount: {
			readonly service: "inventory";
			readonly modelName: "ConsumeCount";
		};
		readonly HeldCount: {
			readonly service: "inventory";
			readonly modelName: "HeldCount";
		};
		readonly AcquireAction: {
			readonly service: "inventory";
			readonly modelName: "AcquireAction";
		};
	};
	readonly limit: {
		readonly Namespace: {
			readonly service: "limit";
			readonly modelName: "Namespace";
		};
		readonly Counter: {
			readonly service: "limit";
			readonly modelName: "Counter";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "limit";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "limit";
			readonly modelName: "LogSetting";
		};
		readonly ScriptSetting: {
			readonly service: "limit";
			readonly modelName: "ScriptSetting";
		};
		readonly TransactionSetting: {
			readonly service: "limit";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "limit";
			readonly modelName: "TransactionSettingV2";
		};
		readonly LimitModel: {
			readonly service: "limit";
			readonly modelName: "LimitModel";
		};
		readonly AcquireAction: {
			readonly service: "limit";
			readonly modelName: "AcquireAction";
		};
	};
	readonly lock: {
		readonly Namespace: {
			readonly service: "lock";
			readonly modelName: "Namespace";
		};
		readonly Mutex: {
			readonly service: "lock";
			readonly modelName: "Mutex";
		};
		readonly LogSetting: {
			readonly service: "lock";
			readonly modelName: "LogSetting";
		};
	};
	readonly log: {
		readonly Namespace: {
			readonly service: "log";
			readonly modelName: "Namespace";
		};
		readonly AccessLog: {
			readonly service: "log";
			readonly modelName: "AccessLog";
		};
		readonly AccessLogCount: {
			readonly service: "log";
			readonly modelName: "AccessLogCount";
		};
		readonly IssueStampSheetLog: {
			readonly service: "log";
			readonly modelName: "IssueStampSheetLog";
		};
		readonly IssueStampSheetLogCount: {
			readonly service: "log";
			readonly modelName: "IssueStampSheetLogCount";
		};
		readonly ExecuteStampSheetLog: {
			readonly service: "log";
			readonly modelName: "ExecuteStampSheetLog";
		};
		readonly ExecuteStampSheetLogCount: {
			readonly service: "log";
			readonly modelName: "ExecuteStampSheetLogCount";
		};
		readonly ExecuteStampTaskLog: {
			readonly service: "log";
			readonly modelName: "ExecuteStampTaskLog";
		};
		readonly ExecuteStampTaskLogCount: {
			readonly service: "log";
			readonly modelName: "ExecuteStampTaskLogCount";
		};
		readonly InGameLog: {
			readonly service: "log";
			readonly modelName: "InGameLog";
		};
		readonly AccessLogWithTelemetry: {
			readonly service: "log";
			readonly modelName: "AccessLogWithTelemetry";
		};
		readonly Insight: {
			readonly service: "log";
			readonly modelName: "Insight";
		};
		readonly FacetModel: {
			readonly service: "log";
			readonly modelName: "FacetModel";
		};
		readonly Dashboard: {
			readonly service: "log";
			readonly modelName: "Dashboard";
		};
		readonly AggregationConfig: {
			readonly service: "log";
			readonly modelName: "AggregationConfig";
		};
		readonly Facet: {
			readonly service: "log";
			readonly modelName: "Facet";
		};
		readonly FacetValueCount: {
			readonly service: "log";
			readonly modelName: "FacetValueCount";
		};
		readonly Label: {
			readonly service: "log";
			readonly modelName: "Label";
		};
		readonly LogEntry: {
			readonly service: "log";
			readonly modelName: "LogEntry";
		};
		readonly NumericRange: {
			readonly service: "log";
			readonly modelName: "NumericRange";
		};
		readonly TimeseriesMetadata: {
			readonly service: "log";
			readonly modelName: "TimeseriesMetadata";
		};
		readonly TimeseriesPoint: {
			readonly service: "log";
			readonly modelName: "TimeseriesPoint";
		};
		readonly TimeseriesValue: {
			readonly service: "log";
			readonly modelName: "TimeseriesValue";
		};
		readonly Trace: {
			readonly service: "log";
			readonly modelName: "Trace";
		};
		readonly MetricModel: {
			readonly service: "log";
			readonly modelName: "MetricModel";
		};
		readonly ResourceFlowNode: {
			readonly service: "log";
			readonly modelName: "ResourceFlowNode";
		};
		readonly ResourceFlowLink: {
			readonly service: "log";
			readonly modelName: "ResourceFlowLink";
		};
		readonly ResourceFlowPivot: {
			readonly service: "log";
			readonly modelName: "ResourceFlowPivot";
		};
		readonly ResourceFlowTrigger: {
			readonly service: "log";
			readonly modelName: "ResourceFlowTrigger";
		};
		readonly InGameLogTag: {
			readonly service: "log";
			readonly modelName: "InGameLogTag";
		};
	};
	readonly loginReward: {
		readonly Namespace: {
			readonly service: "loginReward";
			readonly modelName: "Namespace";
		};
		readonly BonusModel: {
			readonly service: "loginReward";
			readonly modelName: "BonusModel";
		};
		readonly Reward: {
			readonly service: "loginReward";
			readonly modelName: "Reward";
		};
		readonly ReceiveStatus: {
			readonly service: "loginReward";
			readonly modelName: "ReceiveStatus";
		};
		readonly ConsumeAction: {
			readonly service: "loginReward";
			readonly modelName: "ConsumeAction";
		};
		readonly AcquireAction: {
			readonly service: "loginReward";
			readonly modelName: "AcquireAction";
		};
		readonly VerifyAction: {
			readonly service: "loginReward";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "loginReward";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "loginReward";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "loginReward";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "loginReward";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "loginReward";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "loginReward";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "loginReward";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "loginReward";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "loginReward";
			readonly modelName: "TransactionSettingV2";
		};
		readonly ScriptSetting: {
			readonly service: "loginReward";
			readonly modelName: "ScriptSetting";
		};
	};
	readonly lottery: {
		readonly Namespace: {
			readonly service: "lottery";
			readonly modelName: "Namespace";
		};
		readonly LotteryModel: {
			readonly service: "lottery";
			readonly modelName: "LotteryModel";
		};
		readonly PrizeTable: {
			readonly service: "lottery";
			readonly modelName: "PrizeTable";
		};
		readonly Probability: {
			readonly service: "lottery";
			readonly modelName: "Probability";
		};
		readonly Prize: {
			readonly service: "lottery";
			readonly modelName: "Prize";
		};
		readonly PrizeLimit: {
			readonly service: "lottery";
			readonly modelName: "PrizeLimit";
		};
		readonly DrawnPrize: {
			readonly service: "lottery";
			readonly modelName: "DrawnPrize";
		};
		readonly BoxItem: {
			readonly service: "lottery";
			readonly modelName: "BoxItem";
		};
		readonly BoxItems: {
			readonly service: "lottery";
			readonly modelName: "BoxItems";
		};
		readonly AcquireAction: {
			readonly service: "lottery";
			readonly modelName: "AcquireAction";
		};
		readonly Config: {
			readonly service: "lottery";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "lottery";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "lottery";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "lottery";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "lottery";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "lottery";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "lottery";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "lottery";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "lottery";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly matchmaking: {
		readonly Namespace: {
			readonly service: "matchmaking";
			readonly modelName: "Namespace";
		};
		readonly Gathering: {
			readonly service: "matchmaking";
			readonly modelName: "Gathering";
		};
		readonly RatingModel: {
			readonly service: "matchmaking";
			readonly modelName: "RatingModel";
		};
		readonly SeasonModel: {
			readonly service: "matchmaking";
			readonly modelName: "SeasonModel";
		};
		readonly SeasonGathering: {
			readonly service: "matchmaking";
			readonly modelName: "SeasonGathering";
		};
		readonly JoinedSeasonGathering: {
			readonly service: "matchmaking";
			readonly modelName: "JoinedSeasonGathering";
		};
		readonly ScriptSetting: {
			readonly service: "matchmaking";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "matchmaking";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "matchmaking";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "matchmaking";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "matchmaking";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "matchmaking";
			readonly modelName: "TransactionSettingV2";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "matchmaking";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly AttributeRange: {
			readonly service: "matchmaking";
			readonly modelName: "AttributeRange";
		};
		readonly CapacityOfRole: {
			readonly service: "matchmaking";
			readonly modelName: "CapacityOfRole";
		};
		readonly Attribute: {
			readonly service: "matchmaking";
			readonly modelName: "Attribute";
		};
		readonly Player: {
			readonly service: "matchmaking";
			readonly modelName: "Player";
		};
		readonly Rating: {
			readonly service: "matchmaking";
			readonly modelName: "Rating";
		};
		readonly GameResult: {
			readonly service: "matchmaking";
			readonly modelName: "GameResult";
		};
		readonly Ballot: {
			readonly service: "matchmaking";
			readonly modelName: "Ballot";
		};
		readonly SignedBallot: {
			readonly service: "matchmaking";
			readonly modelName: "SignedBallot";
		};
		readonly WrittenBallot: {
			readonly service: "matchmaking";
			readonly modelName: "WrittenBallot";
		};
		readonly Vote: {
			readonly service: "matchmaking";
			readonly modelName: "Vote";
		};
		readonly TimeSpan: {
			readonly service: "matchmaking";
			readonly modelName: "TimeSpan";
		};
	};
	readonly mission: {
		readonly Complete: {
			readonly service: "mission";
			readonly modelName: "Complete";
		};
		readonly NotificationSetting: {
			readonly service: "mission";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "mission";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly CounterScopeModel: {
			readonly service: "mission";
			readonly modelName: "CounterScopeModel";
		};
		readonly Namespace: {
			readonly service: "mission";
			readonly modelName: "Namespace";
		};
		readonly Counter: {
			readonly service: "mission";
			readonly modelName: "Counter";
		};
		readonly CounterModel: {
			readonly service: "mission";
			readonly modelName: "CounterModel";
		};
		readonly MissionGroupModel: {
			readonly service: "mission";
			readonly modelName: "MissionGroupModel";
		};
		readonly MissionTaskModel: {
			readonly service: "mission";
			readonly modelName: "MissionTaskModel";
		};
		readonly ScopedValue: {
			readonly service: "mission";
			readonly modelName: "ScopedValue";
		};
		readonly CompletedMissionTask: {
			readonly service: "mission";
			readonly modelName: "CompletedMissionTask";
		};
		readonly TargetCounterModel: {
			readonly service: "mission";
			readonly modelName: "TargetCounterModel";
		};
		readonly AcquireAction: {
			readonly service: "mission";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "mission";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "mission";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "mission";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "mission";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "mission";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "mission";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "mission";
			readonly modelName: "TransactionResult";
		};
		readonly LogSetting: {
			readonly service: "mission";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "mission";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "mission";
			readonly modelName: "ScriptSetting";
		};
		readonly TransactionSetting: {
			readonly service: "mission";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "mission";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly money2: {
		readonly Namespace: {
			readonly service: "money2";
			readonly modelName: "Namespace";
		};
		readonly Wallet: {
			readonly service: "money2";
			readonly modelName: "Wallet";
		};
		readonly SubscribeTransaction: {
			readonly service: "money2";
			readonly modelName: "SubscribeTransaction";
		};
		readonly SubscriptionStatus: {
			readonly service: "money2";
			readonly modelName: "SubscriptionStatus";
		};
		readonly StoreContentModel: {
			readonly service: "money2";
			readonly modelName: "StoreContentModel";
		};
		readonly StoreSubscriptionContentModel: {
			readonly service: "money2";
			readonly modelName: "StoreSubscriptionContentModel";
		};
		readonly Receipt: {
			readonly service: "money2";
			readonly modelName: "Receipt";
		};
		readonly PlatformSetting: {
			readonly service: "money2";
			readonly modelName: "PlatformSetting";
		};
		readonly AppleAppStoreSetting: {
			readonly service: "money2";
			readonly modelName: "AppleAppStoreSetting";
		};
		readonly GooglePlaySetting: {
			readonly service: "money2";
			readonly modelName: "GooglePlaySetting";
		};
		readonly FakeSetting: {
			readonly service: "money2";
			readonly modelName: "FakeSetting";
		};
		readonly WalletSummary: {
			readonly service: "money2";
			readonly modelName: "WalletSummary";
		};
		readonly DepositTransaction: {
			readonly service: "money2";
			readonly modelName: "DepositTransaction";
		};
		readonly VerifyReceiptEvent: {
			readonly service: "money2";
			readonly modelName: "VerifyReceiptEvent";
		};
		readonly DepositEvent: {
			readonly service: "money2";
			readonly modelName: "DepositEvent";
		};
		readonly WithdrawEvent: {
			readonly service: "money2";
			readonly modelName: "WithdrawEvent";
		};
		readonly RefundEvent: {
			readonly service: "money2";
			readonly modelName: "RefundEvent";
		};
		readonly AppleAppStoreVerifyReceiptEvent: {
			readonly service: "money2";
			readonly modelName: "AppleAppStoreVerifyReceiptEvent";
		};
		readonly GooglePlayVerifyReceiptEvent: {
			readonly service: "money2";
			readonly modelName: "GooglePlayVerifyReceiptEvent";
		};
		readonly AppleAppStoreContent: {
			readonly service: "money2";
			readonly modelName: "AppleAppStoreContent";
		};
		readonly GooglePlayContent: {
			readonly service: "money2";
			readonly modelName: "GooglePlayContent";
		};
		readonly AppleAppStoreSubscriptionContent: {
			readonly service: "money2";
			readonly modelName: "AppleAppStoreSubscriptionContent";
		};
		readonly GooglePlaySubscriptionContent: {
			readonly service: "money2";
			readonly modelName: "GooglePlaySubscriptionContent";
		};
		readonly GooglePlayRealtimeNotificationMessage: {
			readonly service: "money2";
			readonly modelName: "GooglePlayRealtimeNotificationMessage";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "money2";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "money2";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "money2";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "money2";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "money2";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "money2";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "money2";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "money2";
			readonly modelName: "AcquireAction";
		};
	};
	readonly news: {
		readonly Namespace: {
			readonly service: "news";
			readonly modelName: "Namespace";
		};
		readonly Progress: {
			readonly service: "news";
			readonly modelName: "Progress";
		};
		readonly Output: {
			readonly service: "news";
			readonly modelName: "Output";
		};
		readonly View: {
			readonly service: "news";
			readonly modelName: "View";
		};
		readonly Content: {
			readonly service: "news";
			readonly modelName: "Content";
		};
		readonly News: {
			readonly service: "news";
			readonly modelName: "News";
		};
		readonly SetCookieRequestEntry: {
			readonly service: "news";
			readonly modelName: "SetCookieRequestEntry";
		};
		readonly LogSetting: {
			readonly service: "news";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "news";
			readonly modelName: "GitHubCheckoutSetting";
		};
	};
	readonly quest: {
		readonly Namespace: {
			readonly service: "quest";
			readonly modelName: "Namespace";
		};
		readonly Contents: {
			readonly service: "quest";
			readonly modelName: "Contents";
		};
		readonly Reward: {
			readonly service: "quest";
			readonly modelName: "Reward";
		};
		readonly Progress: {
			readonly service: "quest";
			readonly modelName: "Progress";
		};
		readonly CompletedQuestList: {
			readonly service: "quest";
			readonly modelName: "CompletedQuestList";
		};
		readonly QuestGroupModel: {
			readonly service: "quest";
			readonly modelName: "QuestGroupModel";
		};
		readonly QuestModel: {
			readonly service: "quest";
			readonly modelName: "QuestModel";
		};
		readonly AcquireAction: {
			readonly service: "quest";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "quest";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "quest";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "quest";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "quest";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "quest";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "quest";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "quest";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "quest";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "quest";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "quest";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "quest";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "quest";
			readonly modelName: "TransactionSettingV2";
		};
	};
	readonly ranking2: {
		readonly Namespace: {
			readonly service: "ranking2";
			readonly modelName: "Namespace";
		};
		readonly IgnoreUser: {
			readonly service: "ranking2";
			readonly modelName: "IgnoreUser";
		};
		readonly RankingReset: {
			readonly service: "ranking2";
			readonly modelName: "RankingReset";
		};
		readonly GlobalRankingModel: {
			readonly service: "ranking2";
			readonly modelName: "GlobalRankingModel";
		};
		readonly GlobalRankingScore: {
			readonly service: "ranking2";
			readonly modelName: "GlobalRankingScore";
		};
		readonly GlobalRankingReceivedReward: {
			readonly service: "ranking2";
			readonly modelName: "GlobalRankingReceivedReward";
		};
		readonly GlobalRankingData: {
			readonly service: "ranking2";
			readonly modelName: "GlobalRankingData";
		};
		readonly ClusterRankingModel: {
			readonly service: "ranking2";
			readonly modelName: "ClusterRankingModel";
		};
		readonly ClusterRankingScore: {
			readonly service: "ranking2";
			readonly modelName: "ClusterRankingScore";
		};
		readonly ClusterRankingReceivedReward: {
			readonly service: "ranking2";
			readonly modelName: "ClusterRankingReceivedReward";
		};
		readonly ClusterRankingData: {
			readonly service: "ranking2";
			readonly modelName: "ClusterRankingData";
		};
		readonly SubscribeRankingModel: {
			readonly service: "ranking2";
			readonly modelName: "SubscribeRankingModel";
		};
		readonly Subscribe: {
			readonly service: "ranking2";
			readonly modelName: "Subscribe";
		};
		readonly SubscribeRankingScore: {
			readonly service: "ranking2";
			readonly modelName: "SubscribeRankingScore";
		};
		readonly SubscribeRankingData: {
			readonly service: "ranking2";
			readonly modelName: "SubscribeRankingData";
		};
		readonly SubscribeUser: {
			readonly service: "ranking2";
			readonly modelName: "SubscribeUser";
		};
		readonly RankingReward: {
			readonly service: "ranking2";
			readonly modelName: "RankingReward";
		};
		readonly VerifyActionResult: {
			readonly service: "ranking2";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "ranking2";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "ranking2";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "ranking2";
			readonly modelName: "TransactionResult";
		};
		readonly TransactionSetting: {
			readonly service: "ranking2";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "ranking2";
			readonly modelName: "TransactionSettingV2";
		};
		readonly ScriptSetting: {
			readonly service: "ranking2";
			readonly modelName: "ScriptSetting";
		};
		readonly LogSetting: {
			readonly service: "ranking2";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "ranking2";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly AcquireAction: {
			readonly service: "ranking2";
			readonly modelName: "AcquireAction";
		};
		readonly Config: {
			readonly service: "ranking2";
			readonly modelName: "Config";
		};
	};
	readonly realtime: {
		readonly Namespace: {
			readonly service: "realtime";
			readonly modelName: "Namespace";
		};
		readonly Room: {
			readonly service: "realtime";
			readonly modelName: "Room";
		};
		readonly NotificationSetting: {
			readonly service: "realtime";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "realtime";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "realtime";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "realtime";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "realtime";
			readonly modelName: "TransactionSettingV2";
		};
		readonly SyncSetting: {
			readonly service: "realtime";
			readonly modelName: "SyncSetting";
		};
		readonly StateMachineSetting: {
			readonly service: "realtime";
			readonly modelName: "StateMachineSetting";
		};
		readonly ParticipantSetting: {
			readonly service: "realtime";
			readonly modelName: "ParticipantSetting";
		};
	};
	readonly schedule: {
		readonly Namespace: {
			readonly service: "schedule";
			readonly modelName: "Namespace";
		};
		readonly Trigger: {
			readonly service: "schedule";
			readonly modelName: "Trigger";
		};
		readonly Event: {
			readonly service: "schedule";
			readonly modelName: "Event";
		};
		readonly RepeatSetting: {
			readonly service: "schedule";
			readonly modelName: "RepeatSetting";
		};
		readonly RepeatSchedule: {
			readonly service: "schedule";
			readonly modelName: "RepeatSchedule";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "schedule";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "schedule";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "schedule";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "schedule";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "schedule";
			readonly modelName: "AcquireAction";
		};
	};
	readonly script: {
		readonly Namespace: {
			readonly service: "script";
			readonly modelName: "Namespace";
		};
		readonly Script: {
			readonly service: "script";
			readonly modelName: "Script";
		};
		readonly RandomStatus: {
			readonly service: "script";
			readonly modelName: "RandomStatus";
		};
		readonly RandomUsed: {
			readonly service: "script";
			readonly modelName: "RandomUsed";
		};
		readonly AcquireAction: {
			readonly service: "script";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "script";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "script";
			readonly modelName: "VerifyAction";
		};
		readonly Transaction: {
			readonly service: "script";
			readonly modelName: "Transaction";
		};
		readonly VerifyActionResult: {
			readonly service: "script";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "script";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "script";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "script";
			readonly modelName: "TransactionResult";
		};
		readonly TransactionSetting: {
			readonly service: "script";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "script";
			readonly modelName: "TransactionSettingV2";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "script";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "script";
			readonly modelName: "LogSetting";
		};
	};
	readonly seasonRating: {
		readonly Namespace: {
			readonly service: "seasonRating";
			readonly modelName: "Namespace";
		};
		readonly MatchSession: {
			readonly service: "seasonRating";
			readonly modelName: "MatchSession";
		};
		readonly SeasonModel: {
			readonly service: "seasonRating";
			readonly modelName: "SeasonModel";
		};
		readonly TierModel: {
			readonly service: "seasonRating";
			readonly modelName: "TierModel";
		};
		readonly VerifyActionResult: {
			readonly service: "seasonRating";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "seasonRating";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "seasonRating";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "seasonRating";
			readonly modelName: "TransactionResult";
		};
		readonly TransactionSetting: {
			readonly service: "seasonRating";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "seasonRating";
			readonly modelName: "TransactionSettingV2";
		};
		readonly ScriptSetting: {
			readonly service: "seasonRating";
			readonly modelName: "ScriptSetting";
		};
		readonly NotificationSetting: {
			readonly service: "seasonRating";
			readonly modelName: "NotificationSetting";
		};
		readonly MobileNotificationMessage: {
			readonly service: "seasonRating";
			readonly modelName: "MobileNotificationMessage";
		};
		readonly LogSetting: {
			readonly service: "seasonRating";
			readonly modelName: "LogSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "seasonRating";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly GameResult: {
			readonly service: "seasonRating";
			readonly modelName: "GameResult";
		};
		readonly Ballot: {
			readonly service: "seasonRating";
			readonly modelName: "Ballot";
		};
		readonly SignedBallot: {
			readonly service: "seasonRating";
			readonly modelName: "SignedBallot";
		};
		readonly WrittenBallot: {
			readonly service: "seasonRating";
			readonly modelName: "WrittenBallot";
		};
		readonly Vote: {
			readonly service: "seasonRating";
			readonly modelName: "Vote";
		};
		readonly Participation: {
			readonly service: "seasonRating";
			readonly modelName: "Participation";
		};
		readonly ReceivedSeasonReward: {
			readonly service: "seasonRating";
			readonly modelName: "ReceivedSeasonReward";
		};
		readonly AcquireAction: {
			readonly service: "seasonRating";
			readonly modelName: "AcquireAction";
		};
		readonly Config: {
			readonly service: "seasonRating";
			readonly modelName: "Config";
		};
	};
	readonly serialKey: {
		readonly Namespace: {
			readonly service: "serialKey";
			readonly modelName: "Namespace";
		};
		readonly IssueJob: {
			readonly service: "serialKey";
			readonly modelName: "IssueJob";
		};
		readonly SerialKey: {
			readonly service: "serialKey";
			readonly modelName: "SerialKey";
		};
		readonly AcquireAction: {
			readonly service: "serialKey";
			readonly modelName: "AcquireAction";
		};
		readonly VerifyActionResult: {
			readonly service: "serialKey";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "serialKey";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "serialKey";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "serialKey";
			readonly modelName: "TransactionResult";
		};
		readonly CampaignModel: {
			readonly service: "serialKey";
			readonly modelName: "CampaignModel";
		};
		readonly LockoutSetting: {
			readonly service: "serialKey";
			readonly modelName: "LockoutSetting";
		};
		readonly LogSetting: {
			readonly service: "serialKey";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "serialKey";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "serialKey";
			readonly modelName: "TransactionSettingV2";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "serialKey";
			readonly modelName: "GitHubCheckoutSetting";
		};
	};
	readonly showcase: {
		readonly Namespace: {
			readonly service: "showcase";
			readonly modelName: "Namespace";
		};
		readonly SalesItem: {
			readonly service: "showcase";
			readonly modelName: "SalesItem";
		};
		readonly SalesItemGroup: {
			readonly service: "showcase";
			readonly modelName: "SalesItemGroup";
		};
		readonly Showcase: {
			readonly service: "showcase";
			readonly modelName: "Showcase";
		};
		readonly DisplayItem: {
			readonly service: "showcase";
			readonly modelName: "DisplayItem";
		};
		readonly RandomShowcase: {
			readonly service: "showcase";
			readonly modelName: "RandomShowcase";
		};
		readonly PurchaseCount: {
			readonly service: "showcase";
			readonly modelName: "PurchaseCount";
		};
		readonly RandomDisplayItem: {
			readonly service: "showcase";
			readonly modelName: "RandomDisplayItem";
		};
		readonly RandomDisplayItemModel: {
			readonly service: "showcase";
			readonly modelName: "RandomDisplayItemModel";
		};
		readonly ConsumeAction: {
			readonly service: "showcase";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "showcase";
			readonly modelName: "VerifyAction";
		};
		readonly AcquireAction: {
			readonly service: "showcase";
			readonly modelName: "AcquireAction";
		};
		readonly Bonus: {
			readonly service: "showcase";
			readonly modelName: "Bonus";
		};
		readonly Config: {
			readonly service: "showcase";
			readonly modelName: "Config";
		};
		readonly VerifyActionResult: {
			readonly service: "showcase";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "showcase";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "showcase";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "showcase";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "showcase";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "showcase";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "showcase";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "showcase";
			readonly modelName: "TransactionSettingV2";
		};
		readonly ScriptSetting: {
			readonly service: "showcase";
			readonly modelName: "ScriptSetting";
		};
	};
	readonly skillTree: {
		readonly Namespace: {
			readonly service: "skillTree";
			readonly modelName: "Namespace";
		};
		readonly NodeModel: {
			readonly service: "skillTree";
			readonly modelName: "NodeModel";
		};
		readonly Status: {
			readonly service: "skillTree";
			readonly modelName: "Status";
		};
		readonly Config: {
			readonly service: "skillTree";
			readonly modelName: "Config";
		};
		readonly ConsumeAction: {
			readonly service: "skillTree";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "skillTree";
			readonly modelName: "VerifyAction";
		};
		readonly AcquireAction: {
			readonly service: "skillTree";
			readonly modelName: "AcquireAction";
		};
		readonly VerifyActionResult: {
			readonly service: "skillTree";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "skillTree";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "skillTree";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "skillTree";
			readonly modelName: "TransactionResult";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "skillTree";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly ScriptSetting: {
			readonly service: "skillTree";
			readonly modelName: "ScriptSetting";
		};
		readonly TransactionSetting: {
			readonly service: "skillTree";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "skillTree";
			readonly modelName: "TransactionSettingV2";
		};
		readonly LogSetting: {
			readonly service: "skillTree";
			readonly modelName: "LogSetting";
		};
	};
	readonly stamina: {
		readonly Namespace: {
			readonly service: "stamina";
			readonly modelName: "Namespace";
		};
		readonly StaminaModel: {
			readonly service: "stamina";
			readonly modelName: "StaminaModel";
		};
		readonly MaxStaminaTable: {
			readonly service: "stamina";
			readonly modelName: "MaxStaminaTable";
		};
		readonly RecoverIntervalTable: {
			readonly service: "stamina";
			readonly modelName: "RecoverIntervalTable";
		};
		readonly RecoverValueTable: {
			readonly service: "stamina";
			readonly modelName: "RecoverValueTable";
		};
		readonly Stamina: {
			readonly service: "stamina";
			readonly modelName: "Stamina";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "stamina";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "stamina";
			readonly modelName: "LogSetting";
		};
		readonly ScriptSetting: {
			readonly service: "stamina";
			readonly modelName: "ScriptSetting";
		};
		readonly TransactionSetting: {
			readonly service: "stamina";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "stamina";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "stamina";
			readonly modelName: "AcquireAction";
		};
	};
	readonly stateMachine: {
		readonly Namespace: {
			readonly service: "stateMachine";
			readonly modelName: "Namespace";
		};
		readonly Status: {
			readonly service: "stateMachine";
			readonly modelName: "Status";
		};
		readonly StackEntry: {
			readonly service: "stateMachine";
			readonly modelName: "StackEntry";
		};
		readonly Variable: {
			readonly service: "stateMachine";
			readonly modelName: "Variable";
		};
		readonly TransactionSetting: {
			readonly service: "stateMachine";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "stateMachine";
			readonly modelName: "TransactionSettingV2";
		};
		readonly AcquireAction: {
			readonly service: "stateMachine";
			readonly modelName: "AcquireAction";
		};
		readonly Event: {
			readonly service: "stateMachine";
			readonly modelName: "Event";
		};
		readonly ChangeStateEvent: {
			readonly service: "stateMachine";
			readonly modelName: "ChangeStateEvent";
		};
		readonly EmitEvent: {
			readonly service: "stateMachine";
			readonly modelName: "EmitEvent";
		};
		readonly RandomStatus: {
			readonly service: "stateMachine";
			readonly modelName: "RandomStatus";
		};
		readonly RandomUsed: {
			readonly service: "stateMachine";
			readonly modelName: "RandomUsed";
		};
		readonly VerifyActionResult: {
			readonly service: "stateMachine";
			readonly modelName: "VerifyActionResult";
		};
		readonly ConsumeActionResult: {
			readonly service: "stateMachine";
			readonly modelName: "ConsumeActionResult";
		};
		readonly AcquireActionResult: {
			readonly service: "stateMachine";
			readonly modelName: "AcquireActionResult";
		};
		readonly TransactionResult: {
			readonly service: "stateMachine";
			readonly modelName: "TransactionResult";
		};
		readonly LogSetting: {
			readonly service: "stateMachine";
			readonly modelName: "LogSetting";
		};
		readonly ScriptSetting: {
			readonly service: "stateMachine";
			readonly modelName: "ScriptSetting";
		};
	};
	readonly transaction: {
		readonly AcquireAction: {
			readonly service: "transaction";
			readonly modelName: "AcquireAction";
		};
		readonly ConsumeAction: {
			readonly service: "transaction";
			readonly modelName: "ConsumeAction";
		};
		readonly VerifyAction: {
			readonly service: "transaction";
			readonly modelName: "VerifyAction";
		};
		readonly Config: {
			readonly service: "transaction";
			readonly modelName: "Config";
		};
	};
	readonly version: {
		readonly Namespace: {
			readonly service: "version";
			readonly modelName: "Namespace";
		};
		readonly VersionModel: {
			readonly service: "version";
			readonly modelName: "VersionModel";
		};
		readonly MaintenanceModel: {
			readonly service: "version";
			readonly modelName: "MaintenanceModel";
		};
		readonly AcceptVersion: {
			readonly service: "version";
			readonly modelName: "AcceptVersion";
		};
		readonly Status: {
			readonly service: "version";
			readonly modelName: "Status";
		};
		readonly Maintenance: {
			readonly service: "version";
			readonly modelName: "Maintenance";
		};
		readonly TargetVersion: {
			readonly service: "version";
			readonly modelName: "TargetVersion";
		};
		readonly SignTargetVersion: {
			readonly service: "version";
			readonly modelName: "SignTargetVersion";
		};
		readonly ScriptSetting: {
			readonly service: "version";
			readonly modelName: "ScriptSetting";
		};
		readonly GitHubCheckoutSetting: {
			readonly service: "version";
			readonly modelName: "GitHubCheckoutSetting";
		};
		readonly LogSetting: {
			readonly service: "version";
			readonly modelName: "LogSetting";
		};
		readonly TransactionSetting: {
			readonly service: "version";
			readonly modelName: "TransactionSetting";
		};
		readonly TransactionSettingV2: {
			readonly service: "version";
			readonly modelName: "TransactionSettingV2";
		};
		readonly Version: {
			readonly service: "version";
			readonly modelName: "Version";
		};
		readonly ScheduleVersion: {
			readonly service: "version";
			readonly modelName: "ScheduleVersion";
		};
	};
};
/**
 * Stands for the secret `name` in a string value of a row, such as a sign-in provider's private key. The project's files, the
 * deploy template and the generated code hold the name only; whoever deploys gives the value. It must be the whole value: a
 * template with one inside a longer text is refused. Throws when `name` is not capital letters, digits and `_` starting with a
 * letter.
 */
export declare function secret(name: string): string;
interface TransactionSettingV2Shape {
	readonly distributorNamespaceId?: string;
	readonly enableParallelExecution?: boolean;
}
/**
 * Require every output binding so an omitted override still yields a complete settings block. Actions run one at a
 * time by default, so an action can work on what an earlier one in the same transaction wrote.
 */
export declare function transactionSettingV2(overrides?: BindingRecord<TransactionSettingV2Shape>): Required<BindingRecord<TransactionSettingV2Shape>>;
/** Localized label, description, and unit that display entries and property metadata accept. */
export type LocalizedDisplay = LocalizedDisplaySnapshotDto;
/**
 * Result of `PackageDefinition.build()`. A package module exports either a `PackageDefinition` or a `BuiltPackage`
 * for GS2 Studio, which validates the package and writes its files; the DSL defines no members on it.
 */
export type BuiltPackage = object;
/** Declarative package handle returned by `definePackage(...)`. */
export interface PackageDefinition {
	readonly kind: "packageDefinition";
	readonly build: () => BuiltPackage;
}
/** Declare a GS2 Studio package from immutable definitions. */
export declare const definePackage: (spec: PackageSpec) => PackageDefinition;

export {};
