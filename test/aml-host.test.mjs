import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveBaseUrl } from '../dist/nodes/CryptoApis/transport/requestHelpers.js';

test('AML resource with empty amlApiUrl falls back to the AML host default', () => {
	assert.equal(resolveBaseUrl({}, 'aml'), 'https://aml.cryptoapis.io');
});

test('AML resource with a custom amlApiUrl trims it and strips trailing slashes', () => {
	assert.equal(
		resolveBaseUrl({ amlApiUrl: 'https://aml.custom.example/' }, 'aml'),
		'https://aml.custom.example',
	);
});

test('AML resource trims surrounding whitespace around a trailing slash', () => {
	assert.equal(
		resolveBaseUrl({ amlApiUrl: '  https://aml.custom.example/  ' }, 'aml'),
		'https://aml.custom.example',
	);
});

test('AML resource with a whitespace-only amlApiUrl falls back to the AML host default', () => {
	assert.equal(resolveBaseUrl({ amlApiUrl: '   ' }, 'aml'), 'https://aml.cryptoapis.io');
});

test('AML resource strips multiple trailing slashes', () => {
	assert.equal(
		resolveBaseUrl({ amlApiUrl: 'https://aml.custom.example//' }, 'aml'),
		'https://aml.custom.example',
	);
});

test('AML resource never leaks apiUrl when amlApiUrl is missing', () => {
	assert.equal(
		resolveBaseUrl({ apiUrl: 'https://custom.example' }, 'aml'),
		'https://aml.cryptoapis.io',
	);
});

test('non-AML resources keep using apiUrl', () => {
	assert.equal(
		resolveBaseUrl({ apiUrl: 'https://custom.example' }, 'marketData'),
		'https://custom.example',
	);
});

test('non-AML resources fall back to the REST API default when apiUrl is empty', () => {
	assert.equal(resolveBaseUrl({}, 'marketData'), 'https://rest.cryptoapis.io');
});

test('an undefined resource uses apiUrl, falling back to the REST API default', () => {
	assert.equal(
		resolveBaseUrl({ apiUrl: 'https://custom.example' }, undefined),
		'https://custom.example',
	);
	assert.equal(resolveBaseUrl({}, undefined), 'https://rest.cryptoapis.io');
});
