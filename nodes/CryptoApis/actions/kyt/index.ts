import type { INodeProperties } from 'n8n-workflow';
import { blockchainOptions } from '../../transport/blockchainConstants';

/**
 * Blockchains accepted by Check KYT Transfer, Check KYT Withdrawal Attempt, and the
 * blockchain filter of List KYT Transfers — this operation's own enum from the live spec,
 * not the AML resource's screen-transaction enum.
 */
const KYT_CHECK_BLOCKCHAINS = [
	'ethereum',
	'ethereum-classic',
	'binance-smart-chain',
	'bitcoin',
	'bitcoin-cash',
	'dash',
	'dogecoin',
	'litecoin',
	'zcash',
	'xrp',
	'arbitrum',
	'polygon',
	'avalanche',
	'optimism',
	'base',
	'solana',
	'tezos',
	'kaspa',
	'tron',
] as const;

/**
 * Blockchains accepted by Get Source of Funds — narrower than KYT_CHECK_BLOCKCHAINS
 * (no xrp, solana, tezos or kaspa), this operation's own enum from the live spec.
 */
const KYT_SOURCE_OF_FUNDS_BLOCKCHAINS = [
	'ethereum',
	'ethereum-classic',
	'binance-smart-chain',
	'polygon',
	'arbitrum',
	'avalanche',
	'base',
	'optimism',
	'tron',
	'bitcoin',
	'bitcoin-cash',
	'litecoin',
	'dogecoin',
	'dash',
	'zcash',
] as const;

const RISK_BAND_OPTIONS = [
	{ name: 'Low', value: 'low' },
	{ name: 'Medium', value: 'medium' },
	{ name: 'High', value: 'high' },
	{ name: 'Severe', value: 'severe' },
];

const ALERT_STATUS_OPTIONS = [
	{ name: 'Open', value: 'open' },
	{ name: 'In Review', value: 'in_review' },
	{ name: 'Dismissed', value: 'dismissed' },
	{ name: 'Flagged', value: 'flagged' },
];

const DIRECTION_OPTIONS = [
	{ name: 'Incoming', value: 'incoming' },
	{ name: 'Outgoing', value: 'outgoing' },
];

const RULE_DIRECTION_OPTIONS = [
	{ name: 'Incoming', value: 'incoming' },
	{ name: 'Outgoing', value: 'outgoing' },
	{ name: 'Both', value: 'both' },
];

const EXPOSURE_TYPE_OPTIONS = [
	{ name: 'Direct', value: 'direct' },
	{ name: 'Indirect', value: 'indirect' },
];

const CONTRACT_FIELD = {
	displayName: 'Contract',
	name: 'contract',
	type: 'string' as const,
	default: '',
	description: "Token contract; leave out for the chain's native coin",
};

const CHECK_TIMESTAMP_FIELDS = [
	{ displayName: 'From Timestamp', name: 'fromTimestamp', type: 'number' as const, default: 0, description: 'Unix seconds; the time of the latest check, bounds included' },
	{ displayName: 'To Timestamp', name: 'toTimestamp', type: 'number' as const, default: 0, description: 'Unix seconds; the time of the latest check, bounds included' },
];

const LIST_OPERATIONS = [
	'listRiskCategories',
	'listTransfers',
	'listCustomers',
	'listRules',
	'listWithdrawalAttempts',
	'listAlerts',
];

export const kytOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['kyt'] } },
		options: [
			{ name: 'Check Transfer', value: 'checkTransfer', description: 'Check an incoming or outgoing transfer against your rules. Costs 2 AML checks per call.', action: 'Check a KYT transfer' },
			{ name: 'Check Withdrawal Attempt', value: 'checkWithdrawalAttempt', description: 'Check a withdrawal you are about to send against your rules. Costs 2 AML checks per call.', action: 'Check a KYT withdrawal attempt' },
			{ name: 'Create Rule', value: 'createRule', description: 'Create a KYT rule. Free (0 AML checks).', action: 'Create a KYT rule' },
			{ name: 'Create Webhook', value: 'createWebhook', description: 'Register the webhook that receives your KYT alerts. Free (0 AML checks).', action: 'Create a KYT webhook' },
			{ name: 'Delete Customer Data', value: 'deleteCustomerData', description: "Delete a customer's stored transfers, withdrawal checks and alerts. This cannot be undone. Free (0 AML checks).", action: 'Delete stored data for a KYT customer' },
			{ name: 'Delete Rule', value: 'deleteRule', description: 'Delete a KYT rule. This cannot be undone. Free (0 AML checks).', action: 'Delete a KYT rule' },
			{ name: 'Delete Webhook', value: 'deleteWebhook', description: 'Delete your KYT webhook. This cannot be undone. Free (0 AML checks).', action: 'Delete a KYT webhook' },
			{ name: 'Get Alert', value: 'getAlert', description: 'Get an alert by its reference ID. Free (0 AML checks).', action: 'Get a KYT alert' },
			{ name: 'Get Customer', value: 'getCustomer', description: "Get a customer's current risk summary. Free (0 AML checks).", action: 'Get a KYT customer' },
			{ name: 'Get Source of Funds', value: 'getSourceOfFunds', description: 'Start a source-of-funds trace for an address; read the finished result with Get Source of Funds Result and the returned reference ID. Costs 5 AML checks per call.', action: 'Start a KYT source of funds trace' },
			{ name: 'Get Source of Funds Result', value: 'getSourceOfFundsResult', description: 'Get the result of a source-of-funds trace by its reference ID. Free (0 AML checks).', action: 'Get a KYT source of funds result' },
			{ name: 'Get Transfer', value: 'getTransfer', description: 'Get a checked transfer by its reference ID. Free (0 AML checks).', action: 'Get a KYT transfer' },
			{ name: 'Get Webhook', value: 'getWebhook', description: 'Get your KYT webhook. Free (0 AML checks).', action: 'Get a KYT webhook' },
			{ name: 'Get Withdrawal Attempt', value: 'getWithdrawalAttempt', description: 'Get a checked withdrawal attempt by its reference ID. Free (0 AML checks).', action: 'Get a KYT withdrawal attempt' },
			{ name: 'List Alerts', value: 'listAlerts', description: 'List the alerts your rules have raised. Free (0 AML checks).', action: 'List KYT alerts' },
			{ name: 'List Customers', value: 'listCustomers', description: 'List customers with their risk summary. Free (0 AML checks).', action: 'List KYT customers' },
			{ name: 'List Risk Categories', value: 'listRiskCategories', description: 'List the risk categories KYT uses in its rules and alerts. Free (0 AML checks).', action: 'List KYT risk categories' },
			{ name: 'List Rules', value: 'listRules', description: 'List your KYT rules. Free (0 AML checks).', action: 'List KYT rules' },
			{ name: 'List Transfers', value: 'listTransfers', description: 'List checked transfers, optionally filtered. Free (0 AML checks).', action: 'List KYT transfers' },
			{ name: 'List Withdrawal Attempts', value: 'listWithdrawalAttempts', description: 'List checked withdrawal attempts, optionally filtered. Free (0 AML checks).', action: 'List KYT withdrawal attempts' },
			{ name: 'Update Alert', value: 'updateAlert', description: "Update an alert's status. Free (0 AML checks).", action: 'Update a KYT alert' },
			{ name: 'Update Rule', value: 'updateRule', description: 'Update a KYT rule. Free (0 AML checks).', action: 'Update a KYT rule' },
			{ name: 'Update Webhook', value: 'updateWebhook', description: 'Update your KYT webhook. Free (0 AML checks).', action: 'Update a KYT webhook' },
		],
		default: 'listRiskCategories',
	},
];

export const kytFields: INodeProperties[] = [
	// --- Check Transfer / Check Withdrawal Attempt (shared blockchain enum) ---
	{
		displayName: 'Blockchain',
		name: 'blockchain',
		type: 'options',
		required: true,
		default: 'ethereum',
		options: blockchainOptions(KYT_CHECK_BLOCKCHAINS),
		displayOptions: { show: { resource: ['kyt'], operation: ['checkTransfer', 'checkWithdrawalAttempt'] } },
	},
	{
		displayName: 'Transaction Hash',
		name: 'transactionHash',
		type: 'string',
		required: true,
		default: '',
		description: 'Hash of the transaction containing the transfer',
		displayOptions: { show: { resource: ['kyt'], operation: ['checkTransfer'] } },
	},
	{
		displayName: 'Recipient',
		name: 'recipient',
		type: 'string',
		required: true,
		default: '',
		description: 'The address that received this transfer (Check Transfer) or the address you are about to send to (Check Withdrawal Attempt)',
		displayOptions: { show: { resource: ['kyt'], operation: ['checkTransfer', 'checkWithdrawalAttempt'] } },
	},
	{
		displayName: 'Direction',
		name: 'direction',
		type: 'options',
		required: true,
		default: 'outgoing',
		options: DIRECTION_OPTIONS,
		description: 'Incoming: your customer received the transfer; outgoing: your customer sent it',
		displayOptions: { show: { resource: ['kyt'], operation: ['checkTransfer'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['checkTransfer'] } },
		options: [
			CONTRACT_FIELD,
			{ displayName: 'Amount', name: 'amount', type: 'string', default: '', description: 'Only to pick one of several transfers to the same recipient; without it they are added up' },
			{ displayName: 'Customer ID', name: 'customerId', type: 'string', default: '', description: 'Your own reference for your customer: 1 to 128 characters, letters, digits and . _ : - only.' },
			{ displayName: 'Withdrawal ID', name: 'withdrawalId', type: 'string', default: '', description: 'Your ID of the withdrawal; links this check to your withdrawal check with the same ID' },
		],
	},

	// --- Get Transfer ---
	{
		displayName: 'Reference ID',
		name: 'referenceId',
		type: 'string',
		required: true,
		default: '',
		description: 'Unique identifier of the checked transfer, from the Check Transfer answer',
		displayOptions: { show: { resource: ['kyt'], operation: ['getTransfer'] } },
	},

	// --- List Transfers ---
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['listTransfers'] } },
		options: [
			{ displayName: 'Alert Reference ID', name: 'alertReferenceId', type: 'string', default: '', description: 'Transfers linked to this alert' },
			{ displayName: 'Blockchain', name: 'blockchain', type: 'options', default: 'ethereum', options: blockchainOptions(KYT_CHECK_BLOCKCHAINS), description: 'Transfers checked on this blockchain' },
			{ displayName: 'Counterparty Address', name: 'counterpartyAddress', type: 'string', default: '', description: 'Transfers whose counterparty is this address' },
			{ displayName: 'Customer ID', name: 'customerId', type: 'string', default: '', description: 'Transfers checked for this customer' },
			{
				displayName: 'Direction',
				name: 'direction',
				type: 'options',
				default: 'outgoing',
				options: DIRECTION_OPTIONS,
				description: 'Transfers checked with this direction',
			},
			...CHECK_TIMESTAMP_FIELDS,
		],
	},

	// --- Delete Customer Data / Get Customer ---
	{
		displayName: 'Customer ID',
		name: 'customerId',
		type: 'string',
		required: true,
		default: '',
		description: 'Your own reference for your customer: 1 to 128 characters, letters, digits and . _ : - only.',
		displayOptions: { show: { resource: ['kyt'], operation: ['deleteCustomerData', 'getCustomer'] } },
	},

	// --- List Customers ---
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['listCustomers'] } },
		options: [
			{ displayName: 'Risk Band', name: 'riskBand', type: 'options', default: 'low', options: RISK_BAND_OPTIONS, description: 'Customers at this risk band' },
		],
	},

	// --- Get Source of Funds ---
	{
		displayName: 'Blockchain',
		name: 'sourceOfFundsBlockchain',
		type: 'options',
		required: true,
		default: 'ethereum',
		options: blockchainOptions(KYT_SOURCE_OF_FUNDS_BLOCKCHAINS),
		displayOptions: { show: { resource: ['kyt'], operation: ['getSourceOfFunds'] } },
	},
	{
		displayName: 'Address',
		name: 'address',
		type: 'string',
		required: true,
		default: '',
		description: 'The address to get the source and destination of funds for',
		displayOptions: { show: { resource: ['kyt'], operation: ['getSourceOfFunds'] } },
	},

	// --- Get Source of Funds Result ---
	{
		displayName: 'Reference ID',
		name: 'referenceId',
		type: 'string',
		required: true,
		default: '',
		description: 'Unique identifier of this check, from the Get Source of Funds answer',
		displayOptions: { show: { resource: ['kyt'], operation: ['getSourceOfFundsResult'] } },
	},

	// --- Create Rule ---
	{
		displayName: 'Category',
		name: 'category',
		type: 'string',
		required: true,
		default: '',
		description: 'A risk category from List KYT Risk Categories',
		displayOptions: { show: { resource: ['kyt'], operation: ['createRule'] } },
	},
	{
		displayName: 'Exposure Type',
		name: 'exposureType',
		type: 'options',
		required: true,
		default: 'direct',
		options: EXPOSURE_TYPE_OPTIONS,
		description: "Direct: the counterparty itself has this category; indirect: this share of the counterparty's incoming money comes from this category",
		displayOptions: { show: { resource: ['kyt'], operation: ['createRule'] } },
	},
	{
		displayName: 'Direction',
		name: 'direction',
		type: 'options',
		required: true,
		default: 'both',
		options: RULE_DIRECTION_OPTIONS,
		displayOptions: { show: { resource: ['kyt'], operation: ['createRule'] } },
	},
	{
		displayName: 'Risk Band',
		name: 'riskBand',
		type: 'options',
		required: true,
		default: 'high',
		options: RISK_BAND_OPTIONS,
		description: 'The level of the alert this rule raises',
		displayOptions: { show: { resource: ['kyt'], operation: ['createRule'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['createRule'] } },
		options: [
			{ displayName: 'Amount Threshold', name: 'amountThreshold', type: 'string', default: '', description: 'USD; the rule hits from this transfer value up. Leave out for any amount.' },
			{ displayName: 'Exposure Threshold', name: 'exposureThreshold', type: 'string', default: '', description: 'Indirect rules only: the rule hits from this share up, 0 to 1' },
			{ displayName: 'Is Active', name: 'isActive', type: 'boolean', default: true, description: 'Whether false switches the rule off' },
		],
	},

	// --- Update Rule / Delete Rule (reference ID) ---
	{
		displayName: 'Reference ID',
		name: 'referenceId',
		type: 'string',
		required: true,
		default: '',
		description: 'Unique identifier of the rule, from List KYT Rules or its creation',
		displayOptions: { show: { resource: ['kyt'], operation: ['updateRule', 'deleteRule'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['updateRule'] } },
		options: [
			{ displayName: 'Amount Threshold', name: 'amountThreshold', type: 'string', default: '', description: 'USD; the rule hits from this transfer value up. Leave out for any amount.' },
			{ displayName: 'Category', name: 'category', type: 'string', default: '', description: 'A risk category from List KYT Risk Categories' },
			{
				displayName: 'Direction',
				name: 'direction',
				type: 'options',
				default: 'both',
				options: RULE_DIRECTION_OPTIONS,
			},
			{ displayName: 'Exposure Threshold', name: 'exposureThreshold', type: 'string', default: '', description: 'Indirect rules only: the rule hits from this share up, 0 to 1' },
			{
				displayName: 'Exposure Type',
				name: 'exposureType',
				type: 'options',
				default: 'direct',
				options: EXPOSURE_TYPE_OPTIONS,
			},
			{ displayName: 'Is Active', name: 'isActive', type: 'boolean', default: true, description: 'Whether false switches the rule off' },
			{ displayName: 'Risk Band', name: 'riskBand', type: 'options', default: 'high', options: RISK_BAND_OPTIONS, description: 'The level of the alert this rule raises' },
		],
	},

	// --- Check Withdrawal Attempt ---
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'string',
		required: true,
		default: '',
		description: "The amount you are about to send, in the coin's or token's own unit (e.g. 5000 USDT), not in base units",
		displayOptions: { show: { resource: ['kyt'], operation: ['checkWithdrawalAttempt'] } },
	},
	{
		displayName: 'Withdrawal ID',
		name: 'withdrawalId',
		type: 'string',
		required: true,
		default: '',
		description: 'Your own ID for the withdrawal, unique per account: sending it again with the same data checks again (and costs again); with other data it is refused and costs nothing',
		displayOptions: { show: { resource: ['kyt'], operation: ['checkWithdrawalAttempt'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['checkWithdrawalAttempt'] } },
		options: [
			CONTRACT_FIELD,
			{ displayName: 'Customer ID', name: 'customerId', type: 'string', default: '', description: 'Your own reference for your customer: 1 to 128 characters, letters, digits and . _ : - only.' },
		],
	},

	// --- Get Withdrawal Attempt ---
	{
		displayName: 'Reference ID',
		name: 'referenceId',
		type: 'string',
		required: true,
		default: '',
		description: 'Unique identifier of the checked withdrawal, from the Check Withdrawal Attempt answer',
		displayOptions: { show: { resource: ['kyt'], operation: ['getWithdrawalAttempt'] } },
	},

	// --- List Withdrawal Attempts ---
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['listWithdrawalAttempts'] } },
		options: [
			{ displayName: 'Customer ID', name: 'customerId', type: 'string', default: '', description: 'Withdrawal attempts checked for this customer' },
			...CHECK_TIMESTAMP_FIELDS,
		],
	},

	// --- List Alerts ---
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['listAlerts'] } },
		options: [
			{
				displayName: 'Alert Type',
				name: 'alertType',
				type: 'options',
				default: 'check',
				options: [
					{ name: 'Check', value: 'check' },
					{ name: 'Address', value: 'address' },
				],
				description: 'Alerts of this type',
			},
			{ displayName: 'Customer ID', name: 'customerId', type: 'string', default: '', description: 'An alert raised for one address matches when any of its customers is this one' },
			{ displayName: 'From Timestamp', name: 'fromTimestamp', type: 'number', default: 0, description: 'Unix seconds; compared with createdTimestamp, when the alert was raised, bounds included' },
			{ displayName: 'Risk Band', name: 'riskBand', type: 'options', default: 'low', options: RISK_BAND_OPTIONS, description: 'Alerts at this risk band' },
			{ displayName: 'Status', name: 'status', type: 'options', default: 'open', options: ALERT_STATUS_OPTIONS, description: 'Alerts with this status' },
			{ displayName: 'To Timestamp', name: 'toTimestamp', type: 'number', default: 0, description: 'Unix seconds; compared with createdTimestamp, when the alert was raised, bounds included' },
		],
	},

	// --- Get Alert / Update Alert ---
	{
		displayName: 'Reference ID',
		name: 'referenceId',
		type: 'string',
		required: true,
		default: '',
		description: 'Unique identifier of the alert, from List KYT Alerts',
		displayOptions: { show: { resource: ['kyt'], operation: ['getAlert', 'updateAlert'] } },
	},
	{
		displayName: 'Status',
		name: 'status',
		type: 'options',
		required: true,
		default: 'in_review',
		options: ALERT_STATUS_OPTIONS,
		displayOptions: { show: { resource: ['kyt'], operation: ['updateAlert'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['updateAlert'] } },
		options: [
			{ displayName: 'Comment', name: 'comment', type: 'string', default: '', description: 'Up to 500 characters; kept in the alert\'s status history with this change' },
		],
	},

	// --- Create Webhook ---
	{
		displayName: 'Callback URL',
		name: 'callbackUrl',
		type: 'string',
		required: true,
		default: '',
		description: 'The URL we send your KYT alerts to; must be verified in your Dashboard',
		displayOptions: { show: { resource: ['kyt'], operation: ['createWebhook'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['createWebhook'] } },
		options: [
			{ displayName: 'Callback Secret Key', name: 'callbackSecretKey', type: 'string', typeOptions: { password: true }, default: '', description: 'Secret key that signs the webhook, as the AML monitoring webhooks are signed' },
			{ displayName: 'Is Active', name: 'isActive', type: 'boolean', default: true, description: 'Whether the webhook is sent' },
		],
	},

	// --- Update Webhook ---
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['kyt'], operation: ['updateWebhook'] } },
		options: [
			{ displayName: 'Callback URL', name: 'callbackUrl', type: 'string', default: '', description: 'The URL we send your KYT alerts to; must be verified in your Dashboard' },
			{ displayName: 'Callback Secret Key', name: 'callbackSecretKey', type: 'string', typeOptions: { password: true }, default: '', description: 'Secret key that signs the webhook, as the AML monitoring webhooks are signed' },
			{ displayName: 'Is Active', name: 'isActive', type: 'boolean', default: true, description: 'Whether the webhook is sent; kept when not sent' },
		],
	},

	// --- Pagination (all list operations) ---
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: { show: { resource: ['kyt'], operation: LIST_OPERATIONS } },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 200 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: { resource: ['kyt'], operation: LIST_OPERATIONS, returnAll: [false] } },
	},
];
