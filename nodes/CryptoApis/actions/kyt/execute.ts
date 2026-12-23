import type { IExecuteFunctions, INodeExecutionData, IDataObject, IHttpRequestMethods } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { cryptoApisRequest, unwrapSingleItem } from '../../transport/requestHelpers';
import { handleCursorPagination } from '../../transport/paginationHelpers';

const KYT_PATH = '/kyt';

function requireField(ctx: IExecuteFunctions, index: number, name: string): string {
	const value = ctx.getNodeParameter(name, index) as string;
	if (!value) {
		throw new NodeOperationError(ctx.getNode(), `${name} is required`, { itemIndex: index });
	}
	return value;
}

async function requestItem(
	ctx: IExecuteFunctions,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
): Promise<INodeExecutionData[]> {
	const response = await cryptoApisRequest.call(ctx, {
		method,
		endpoint: `${KYT_PATH}${path}`,
		body,
		resource: 'kyt',
	});
	return [{ json: unwrapSingleItem(response) }];
}

async function listItems(
	ctx: IExecuteFunctions,
	index: number,
	path: string,
	qs: IDataObject,
): Promise<INodeExecutionData[]> {
	const returnAll = ctx.getNodeParameter('returnAll', index) as boolean;
	const limit = returnAll ? 0 : (ctx.getNodeParameter('limit', index) as number);
	const items = await handleCursorPagination.call(
		ctx,
		{ method: 'GET', endpoint: `${KYT_PATH}${path}`, qs, resource: 'kyt' },
		returnAll,
		limit,
		'data',
	);
	return items.map((item) => ({ json: item }));
}

export async function executeKyt(
	this: IExecuteFunctions,
	index: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', index) as string;

	if (operation === 'listRiskCategories') {
		return listItems(this, index, '/categories', {});
	}

	if (operation === 'checkTransfer') {
		const blockchain = requireField(this, index, 'blockchain');
		const transactionHash = requireField(this, index, 'transactionHash');
		const recipient = requireField(this, index, 'recipient');
		const direction = requireField(this, index, 'direction');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		const body: IDataObject = { transactionHash, recipient, direction, ...additionalFields };
		return requestItem(this, 'POST', `/${blockchain}/transfers`, body);
	}

	if (operation === 'getTransfer') {
		const referenceId = requireField(this, index, 'referenceId');
		return requestItem(this, 'GET', `/transfers/${encodeURIComponent(referenceId)}`);
	}

	if (operation === 'listTransfers') {
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return listItems(this, index, '/transfers', additionalFields);
	}

	if (operation === 'deleteCustomerData') {
		const customerId = requireField(this, index, 'customerId');
		return requestItem(this, 'DELETE', `/customers/${encodeURIComponent(customerId)}`);
	}

	if (operation === 'getCustomer') {
		const customerId = requireField(this, index, 'customerId');
		return requestItem(this, 'GET', `/customers/${encodeURIComponent(customerId)}`);
	}

	if (operation === 'listCustomers') {
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return listItems(this, index, '/customers', additionalFields);
	}

	if (operation === 'getSourceOfFunds') {
		const blockchain = requireField(this, index, 'sourceOfFundsBlockchain');
		const address = requireField(this, index, 'address');
		return requestItem(this, 'POST', `/${blockchain}/source-of-funds`, { address });
	}

	if (operation === 'getSourceOfFundsResult') {
		const referenceId = requireField(this, index, 'referenceId');
		return requestItem(this, 'GET', `/source-of-funds/${encodeURIComponent(referenceId)}`);
	}

	if (operation === 'listRules') {
		return listItems(this, index, '/rules', {});
	}

	if (operation === 'createRule') {
		const category = requireField(this, index, 'category');
		const exposureType = requireField(this, index, 'exposureType');
		const direction = requireField(this, index, 'direction');
		const riskBand = requireField(this, index, 'riskBand');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		const body: IDataObject = { category, exposureType, direction, riskBand, ...additionalFields };
		return requestItem(this, 'POST', '/rules', body);
	}

	if (operation === 'updateRule') {
		const referenceId = requireField(this, index, 'referenceId');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return requestItem(this, 'PATCH', `/rules/${encodeURIComponent(referenceId)}`, additionalFields);
	}

	if (operation === 'deleteRule') {
		const referenceId = requireField(this, index, 'referenceId');
		return requestItem(this, 'DELETE', `/rules/${encodeURIComponent(referenceId)}`);
	}

	if (operation === 'checkWithdrawalAttempt') {
		const blockchain = requireField(this, index, 'blockchain');
		const recipient = requireField(this, index, 'recipient');
		const amount = requireField(this, index, 'amount');
		const withdrawalId = requireField(this, index, 'withdrawalId');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		const body: IDataObject = { recipient, amount, withdrawalId, ...additionalFields };
		return requestItem(this, 'POST', `/${blockchain}/withdrawal-attempts`, body);
	}

	if (operation === 'getWithdrawalAttempt') {
		const referenceId = requireField(this, index, 'referenceId');
		return requestItem(this, 'GET', `/withdrawal-attempts/${encodeURIComponent(referenceId)}`);
	}

	if (operation === 'listWithdrawalAttempts') {
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return listItems(this, index, '/withdrawal-attempts', additionalFields);
	}

	if (operation === 'listAlerts') {
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return listItems(this, index, '/alerts', additionalFields);
	}

	if (operation === 'getAlert') {
		const referenceId = requireField(this, index, 'referenceId');
		return requestItem(this, 'GET', `/alerts/${encodeURIComponent(referenceId)}`);
	}

	if (operation === 'updateAlert') {
		const referenceId = requireField(this, index, 'referenceId');
		const status = requireField(this, index, 'status');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		const body: IDataObject = { status, ...additionalFields };
		return requestItem(this, 'PATCH', `/alerts/${encodeURIComponent(referenceId)}`, body);
	}

	if (operation === 'createWebhook') {
		const callbackUrl = requireField(this, index, 'callbackUrl');
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		const body: IDataObject = { callbackUrl, ...additionalFields };
		return requestItem(this, 'POST', '/webhook', body);
	}

	if (operation === 'getWebhook') {
		return requestItem(this, 'GET', '/webhook');
	}

	if (operation === 'updateWebhook') {
		const additionalFields = this.getNodeParameter('additionalFields', index, {}) as IDataObject;
		return requestItem(this, 'PATCH', '/webhook', additionalFields);
	}

	if (operation === 'deleteWebhook') {
		return requestItem(this, 'DELETE', '/webhook');
	}

	throw new NodeOperationError(this.getNode(), `Unsupported KYT operation: ${operation}`, { itemIndex: index });
}
