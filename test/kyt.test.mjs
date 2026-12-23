import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveBaseUrl } from '../dist/nodes/CryptoApis/transport/requestHelpers.js';
import { handleCursorPagination } from '../dist/nodes/CryptoApis/transport/paginationHelpers.js';
import { executeKyt } from '../dist/nodes/CryptoApis/actions/kyt/execute.js';
import { kytOperations, kytFields } from '../dist/nodes/CryptoApis/actions/kyt/index.js';
import { executeAml } from '../dist/nodes/CryptoApis/actions/aml/execute.js';
import { executeBroadcast } from '../dist/nodes/CryptoApis/actions/broadcast/execute.js';
import { router } from '../dist/nodes/CryptoApis/actions/router.js';
import { CryptoApis } from '../dist/nodes/CryptoApis/CryptoApis.node.js';

const AML_HOST = 'https://aml.example';

function makeContext(params, responses) {
	const requests = [];
	const queue = [...responses];
	const ctx = {
		getNodeParameter(name, index, fallback) {
			if (Object.prototype.hasOwnProperty.call(params, name)) return params[name];
			return fallback;
		},
		async getCredentials() {
			return { apiKey: 'k', apiUrl: 'https://rest.example', amlApiUrl: AML_HOST };
		},
		getNode() {
			return { name: 'Crypto APIs', type: 'cryptoApis', typeVersion: 1 };
		},
		helpers: {
			async httpRequestWithAuthentication(_credentialType, options) {
				requests.push(options);
				return queue.shift() ?? { data: {} };
			},
		},
	};
	return { ctx, requests };
}

const SINGLE_ITEM = { data: { item: { referenceId: 'ref-1' } } };
const LIST_PAGE = { data: { items: [{ id: '1' }], hasMore: false, limit: 10 } };

// One case per public KYT route (operation value, method, path, qs, body).
const OPERATIONS = [
	{
		name: 'listRiskCategories',
		params: { returnAll: false, limit: 10 },
		method: 'GET',
		path: '/kyt/categories',
		qs: { limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'checkTransfer',
		params: {
			blockchain: 'ethereum',
			transactionHash: '0xabc',
			recipient: '0xrecipient',
			direction: 'outgoing',
			additionalFields: { contract: '0xtoken', amount: '5000', customerId: 'customer-1', withdrawalId: 'withdrawal-1' },
		},
		method: 'POST',
		path: '/kyt/ethereum/transfers',
		body: {
			data: {
				item: {
					transactionHash: '0xabc',
					recipient: '0xrecipient',
					direction: 'outgoing',
					contract: '0xtoken',
					amount: '5000',
					customerId: 'customer-1',
					withdrawalId: 'withdrawal-1',
				},
			},
		},
		response: SINGLE_ITEM,
	},
	{
		name: 'getTransfer',
		params: { referenceId: 'ref id/1' },
		method: 'GET',
		path: '/kyt/transfers/ref%20id%2F1',
		response: SINGLE_ITEM,
	},
	{
		name: 'listTransfers',
		params: { returnAll: false, limit: 10, additionalFields: { customerId: 'customer-1', direction: 'outgoing' } },
		method: 'GET',
		path: '/kyt/transfers',
		qs: { customerId: 'customer-1', direction: 'outgoing', limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'deleteCustomerData',
		params: { customerId: 'customer one' },
		method: 'DELETE',
		path: '/kyt/customers/customer%20one',
		response: { data: { item: { customerId: 'customer one', deletedTransfers: 0, deletedWithdrawalAttempts: 0, deletedAlerts: 0 } } },
	},
	{
		name: 'getCustomer',
		params: { customerId: 'customer-1' },
		method: 'GET',
		path: '/kyt/customers/customer-1',
		response: SINGLE_ITEM,
	},
	{
		name: 'listCustomers',
		params: { returnAll: false, limit: 10, additionalFields: { riskBand: 'high' } },
		method: 'GET',
		path: '/kyt/customers',
		qs: { riskBand: 'high', limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'getSourceOfFunds',
		params: { sourceOfFundsBlockchain: 'ethereum', address: '0xaddress' },
		method: 'POST',
		path: '/kyt/ethereum/source-of-funds',
		body: { data: { item: { address: '0xaddress' } } },
		response: SINGLE_ITEM,
	},
	{
		name: 'getSourceOfFundsResult',
		params: { referenceId: 'ref-2' },
		method: 'GET',
		path: '/kyt/source-of-funds/ref-2',
		response: SINGLE_ITEM,
	},
	{
		name: 'listRules',
		params: { returnAll: false, limit: 10 },
		method: 'GET',
		path: '/kyt/rules',
		qs: { limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'createRule',
		params: {
			category: 'sanctions',
			exposureType: 'direct',
			direction: 'both',
			riskBand: 'high',
			additionalFields: { amountThreshold: '1000', exposureThreshold: '0.1', isActive: true },
		},
		method: 'POST',
		path: '/kyt/rules',
		body: {
			data: {
				item: {
					category: 'sanctions',
					exposureType: 'direct',
					direction: 'both',
					riskBand: 'high',
					amountThreshold: '1000',
					exposureThreshold: '0.1',
					isActive: true,
				},
			},
		},
		response: SINGLE_ITEM,
	},
	{
		name: 'updateRule',
		params: { referenceId: 'rule-1', additionalFields: { riskBand: 'severe' } },
		method: 'PATCH',
		path: '/kyt/rules/rule-1',
		body: { data: { item: { riskBand: 'severe' } } },
		response: SINGLE_ITEM,
	},
	{
		name: 'deleteRule',
		params: { referenceId: 'rule-1' },
		method: 'DELETE',
		path: '/kyt/rules/rule-1',
		response: SINGLE_ITEM,
	},
	{
		name: 'checkWithdrawalAttempt',
		params: {
			blockchain: 'ethereum',
			recipient: '0xrecipient',
			amount: '5000',
			withdrawalId: 'withdrawal-1',
			additionalFields: { contract: '0xtoken', customerId: 'customer-1' },
		},
		method: 'POST',
		path: '/kyt/ethereum/withdrawal-attempts',
		body: {
			data: {
				item: {
					recipient: '0xrecipient',
					amount: '5000',
					withdrawalId: 'withdrawal-1',
					contract: '0xtoken',
					customerId: 'customer-1',
				},
			},
		},
		response: SINGLE_ITEM,
	},
	{
		name: 'getWithdrawalAttempt',
		params: { referenceId: 'wa-1' },
		method: 'GET',
		path: '/kyt/withdrawal-attempts/wa-1',
		response: SINGLE_ITEM,
	},
	{
		name: 'listWithdrawalAttempts',
		params: { returnAll: false, limit: 10, additionalFields: { customerId: 'customer-1' } },
		method: 'GET',
		path: '/kyt/withdrawal-attempts',
		qs: { customerId: 'customer-1', limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'listAlerts',
		params: { returnAll: false, limit: 10, additionalFields: { status: 'open' } },
		method: 'GET',
		path: '/kyt/alerts',
		qs: { status: 'open', limit: 10 },
		response: LIST_PAGE,
	},
	{
		name: 'getAlert',
		params: { referenceId: 'alert-1' },
		method: 'GET',
		path: '/kyt/alerts/alert-1',
		response: SINGLE_ITEM,
	},
	{
		name: 'updateAlert',
		params: { referenceId: 'alert-1', status: 'dismissed', additionalFields: { comment: 'ok' } },
		method: 'PATCH',
		path: '/kyt/alerts/alert-1',
		body: { data: { item: { status: 'dismissed', comment: 'ok' } } },
		response: SINGLE_ITEM,
	},
	{
		name: 'createWebhook',
		params: { callbackUrl: 'https://example.com/kyt-webhook', additionalFields: { callbackSecretKey: 'a-secret', isActive: true } },
		method: 'POST',
		path: '/kyt/webhook',
		body: { data: { item: { callbackUrl: 'https://example.com/kyt-webhook', callbackSecretKey: 'a-secret', isActive: true } } },
		response: SINGLE_ITEM,
	},
	{
		name: 'getWebhook',
		params: {},
		method: 'GET',
		path: '/kyt/webhook',
		response: SINGLE_ITEM,
	},
	{
		name: 'updateWebhook',
		params: { additionalFields: { isActive: false } },
		method: 'PATCH',
		path: '/kyt/webhook',
		body: { data: { item: { isActive: false } } },
		response: SINGLE_ITEM,
	},
	{
		name: 'deleteWebhook',
		params: {},
		method: 'DELETE',
		path: '/kyt/webhook',
		response: SINGLE_ITEM,
	},
];

for (const spec of OPERATIONS) {
	test(`${spec.name} sends the expected request`, async () => {
		const { ctx, requests } = makeContext({ operation: spec.name, ...spec.params }, [spec.response]);
		await executeKyt.call(ctx, 0);

		assert.equal(requests.length, 1);
		const req = requests[0];
		assert.equal(req.method, spec.method);
		assert.equal(req.url, `${AML_HOST}${spec.path}`);
		assert.equal(req.headers['x-source'], 'n8n-kyt');
		assert.deepEqual(req.qs, spec.qs);
		assert.deepEqual(req.body, spec.body);
	});
}

// Required fields: an empty value rejects before any HTTP call, naming the field.
const REQUIRED_FIELDS = [
	{ operation: 'checkTransfer', field: 'blockchain' },
	{ operation: 'checkTransfer', field: 'transactionHash' },
	{ operation: 'checkTransfer', field: 'recipient' },
	{ operation: 'checkTransfer', field: 'direction' },
	{ operation: 'getTransfer', field: 'referenceId' },
	{ operation: 'deleteCustomerData', field: 'customerId' },
	{ operation: 'getCustomer', field: 'customerId' },
	{ operation: 'getSourceOfFunds', field: 'sourceOfFundsBlockchain' },
	{ operation: 'getSourceOfFunds', field: 'address' },
	{ operation: 'getSourceOfFundsResult', field: 'referenceId' },
	{ operation: 'createRule', field: 'category' },
	{ operation: 'createRule', field: 'exposureType' },
	{ operation: 'createRule', field: 'direction' },
	{ operation: 'createRule', field: 'riskBand' },
	{ operation: 'updateRule', field: 'referenceId' },
	{ operation: 'deleteRule', field: 'referenceId' },
	{ operation: 'checkWithdrawalAttempt', field: 'blockchain' },
	{ operation: 'checkWithdrawalAttempt', field: 'recipient' },
	{ operation: 'checkWithdrawalAttempt', field: 'amount' },
	{ operation: 'checkWithdrawalAttempt', field: 'withdrawalId' },
	{ operation: 'getWithdrawalAttempt', field: 'referenceId' },
	{ operation: 'getAlert', field: 'referenceId' },
	{ operation: 'updateAlert', field: 'referenceId' },
	{ operation: 'updateAlert', field: 'status' },
	{ operation: 'createWebhook', field: 'callbackUrl' },
];

for (const { operation, field } of REQUIRED_FIELDS) {
	test(`${operation} rejects an empty ${field} before any request`, async () => {
		const spec = OPERATIONS.find((o) => o.name === operation);
		const params = { operation, ...spec.params, [field]: '' };
		const { ctx, requests } = makeContext(params, [spec.response]);

		await assert.rejects(() => executeKyt.call(ctx, 0), (error) => error.message.includes(field));
		assert.equal(requests.length, 0);
	});
}

test('listTransfers with Return All on follows nextStartingAfter across two pages', async () => {
	// The pager only looks for a next page when a page comes back full (page size 50), so
	// the first page must have exactly 50 items to not look like the last one.
	const page1Items = Array.from({ length: 50 }, (_, i) => ({ referenceId: `page-1-${i}` }));
	const { ctx, requests } = makeContext(
		{ operation: 'listTransfers', returnAll: true, additionalFields: {} },
		[
			{ data: { items: page1Items, hasMore: true, nextStartingAfter: 'cursor-1', limit: 50 } },
			{ data: { items: [{ referenceId: 'page-2-a' }], hasMore: false, limit: 50 } },
		],
	);

	const result = await executeKyt.call(ctx, 0);

	assert.equal(requests.length, 2);
	assert.equal(requests[0].url, `${AML_HOST}/kyt/transfers`);
	assert.equal(requests[1].url, `${AML_HOST}/kyt/transfers`);
	assert.equal(requests[0].qs.startingAfter, undefined);
	assert.equal(requests[1].qs.startingAfter, 'cursor-1');
	assert.equal(result.length, 51);
	assert.equal(result[0].json.referenceId, 'page-1-0');
	assert.equal(result[50].json.referenceId, 'page-2-a');
});

test('resolveBaseUrl returns the AML host for kyt (default)', () => {
	assert.equal(resolveBaseUrl({}, 'kyt'), 'https://aml.cryptoapis.io');
});

test('resolveBaseUrl returns the AML host for kyt (custom, trailing slash)', () => {
	assert.equal(
		resolveBaseUrl({ amlApiUrl: 'https://aml.custom.example/' }, 'kyt'),
		'https://aml.custom.example',
	);
});

test('resolveBaseUrl returns the AML host for kyt (whitespace-only amlApiUrl)', () => {
	assert.equal(resolveBaseUrl({ amlApiUrl: '   ' }, 'kyt'), 'https://aml.cryptoapis.io');
});

test('resolveBaseUrl never leaks apiUrl for kyt', () => {
	assert.equal(
		resolveBaseUrl({ apiUrl: 'https://custom.example' }, 'kyt'),
		'https://aml.cryptoapis.io',
	);
});

test('an existing POST operation (broadcast) still sends the same wrapped body', async () => {
	const { ctx, requests } = makeContext(
		{
			blockchainType: 'xrp',
			network: 'mainnet',
			signedTransactionHex: 'deadbeef',
		},
		[{ data: { item: { transactionId: 'tx-1' } } }],
	);

	await executeBroadcast.call(ctx, 0);

	assert.equal(requests.length, 1);
	assert.equal(requests[0].method, 'POST');
	assert.deepEqual(requests[0].body, { data: { item: { signedTransactionHex: 'deadbeef' } } });
});

// Each AML operation's full request URL on the AML host root.
const AML_OPERATIONS = [
	{
		name: 'verifyAddress',
		params: { operation: 'verifyAddress', address: '0xaddress' },
		url: `${AML_HOST}/addresses/0xaddress`,
	},
	{
		name: 'screenTransaction',
		params: { operation: 'screenTransaction', blockchain: 'ethereum', transactionHash: '0xhash' },
		url: `${AML_HOST}/transactions/ethereum/0xhash`,
	},
	{
		name: 'getAddressExposure',
		params: { operation: 'getAddressExposure', exposureBlockchain: 'ethereum', address: '0xaddress' },
		url: `${AML_HOST}/exposure/ethereum/0xaddress`,
	},
	{
		name: 'listAddressExposurePaths',
		params: {
			operation: 'listAddressExposurePaths',
			exposureBlockchain: 'ethereum',
			address: '0xaddress',
			pageLimit: 10,
			startingAfter: '',
			rootAddress: '',
		},
		url: `${AML_HOST}/exposure/ethereum/0xaddress/paths`,
	},
];

for (const spec of AML_OPERATIONS) {
	test(`AML ${spec.name} sends a GET with no body to the AML host-root path`, async () => {
		const { ctx, requests } = makeContext(spec.params, [{ data: { item: {}, items: [] } }]);

		await executeAml.call(ctx, 0);

		assert.equal(requests.length, 1);
		assert.equal(requests[0].method, 'GET');
		assert.equal(requests[0].url, spec.url);
		assert.equal(requests[0].body, undefined);
	});
}

test('calling the router with resource kyt reaches executeKyt', async () => {
	const { ctx, requests } = makeContext(
		{ resource: 'kyt', operation: 'listRiskCategories', returnAll: false, limit: 10 },
		[LIST_PAGE],
	);

	await router.call(ctx, 0);

	assert.equal(requests.length, 1);
	assert.equal(requests[0].url, `${AML_HOST}/kyt/categories`);
});

test('the CryptoApis node description lists the kyt resource option and the KYT operation property', () => {
	const node = new CryptoApis();
	const resourceField = node.description.properties.find((p) => p.name === 'resource');
	const resourceValues = resourceField.options.map((o) => o.value);
	assert.ok(resourceValues.includes('kyt'));

	const kytOperationField = node.description.properties.find(
		(p) => p.name === 'operation' && p.displayOptions?.show?.resource?.includes('kyt'),
	);
	assert.ok(kytOperationField, 'the KYT operation property should be present in the node description');
	assert.deepEqual(
		kytOperationField.options.map((o) => o.value).sort(),
		OPERATIONS.map((o) => o.name).sort(),
	);

	for (const field of kytFields) {
		assert.ok(
			node.description.properties.includes(field),
			`the node description should include the kytFields entry "${field.name}"`,
		);
	}
});

test('handleCursorPagination default source ignores data.nextStartingAfter and stops after one page', async () => {
	const { ctx, requests } = makeContext({}, [
		{ data: { items: Array.from({ length: 50 }, (_, i) => ({ id: `${i}` })), nextStartingAfter: 'cursor-1' } },
	]);

	const items = await handleCursorPagination.call(ctx, { method: 'GET', endpoint: '/items', resource: 'addressLatest' }, true, 50);

	assert.equal(requests.length, 1);
	assert.equal(items.length, 50);
});

test('handleCursorPagination default source follows meta.cursors.nextStartingAfter across two pages', async () => {
	const { ctx, requests } = makeContext({}, [
		{ data: { items: Array.from({ length: 50 }, (_, i) => ({ id: `${i}` })) }, meta: { cursors: { nextStartingAfter: 'cursor-1' } } },
		{ data: { items: [{ id: 'last' }] } },
	]);

	const items = await handleCursorPagination.call(ctx, { method: 'GET', endpoint: '/items', resource: 'addressLatest' }, true, 50);

	assert.equal(requests.length, 2);
	assert.equal(items.length, 51);
});

test('the KYT operation option list is exactly the 23 documented operations, each costed in AML checks', () => {
	const operationField = kytOperations.find((f) => f.name === 'operation');
	const values = operationField.options.map((o) => o.value);
	assert.deepEqual(values.sort(), OPERATIONS.map((o) => o.name).sort());

	const costByOperation = {
		checkTransfer: 'Costs 2 AML checks per call.',
		checkWithdrawalAttempt: 'Costs 2 AML checks per call.',
		getSourceOfFunds: 'Costs 5 AML checks per call.',
	};
	for (const option of operationField.options) {
		const expectedCost = costByOperation[option.value] ?? 'Free (0 AML checks).';
		assert.ok(
			option.description.includes(expectedCost),
			`${option.value} description should include "${expectedCost}": ${option.description}`,
		);
	}
});

test('no KYT option or field description mentions credits', () => {
	const operationField = kytOperations.find((f) => f.name === 'operation');
	for (const option of operationField.options) {
		assert.doesNotMatch(option.description, /credit/i);
	}
	for (const field of kytFields) {
		if (field.description) assert.doesNotMatch(field.description, /credit/i);
		if (field.options) {
			for (const option of field.options) {
				if (option.description) assert.doesNotMatch(option.description, /credit/i);
			}
		}
	}
});

test('the Check Transfer / Check Withdrawal Attempt blockchain dropdown matches the live spec enum', () => {
	const blockchainField = kytFields.find(
		(f) => f.name === 'blockchain' && f.displayOptions.show.operation.includes('checkTransfer'),
	);
	const values = blockchainField.options.map((o) => o.value);
	assert.deepEqual(values, [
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
	]);
});

test('the Get Source of Funds blockchain dropdown matches the live spec enum', () => {
	const blockchainField = kytFields.find((f) => f.name === 'sourceOfFundsBlockchain');
	const values = blockchainField.options.map((o) => o.value);
	assert.deepEqual(values, [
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
	]);
});
