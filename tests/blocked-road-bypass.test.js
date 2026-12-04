import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  edgeCrossesBlockedNode,
  findShortestValidNtsaRoute,
  validateNtsaRoute
} from '../src/engine/bfsSolver.js';

test('rejects a shortcut edge that crosses a blocked top-road node', () => {
  const blockedNodes = ['TOP_W_FLUSH_E'];
  const route = [
    'TOP_W_JCT_N',
    'TOP_W_FLUSH_APPROACH',
    'TOP_W_FLUSH_W',
    'TOP_W_ZEBRA1',
    'TOP_W_JCT_W',
    'TOP_W_POST'
  ];

  assert.equal(
    edgeCrossesBlockedNode('TOP_W_JCT_N', 'TOP_W_FLUSH_APPROACH', blockedNodes),
    'TOP_W_FLUSH_E'
  );
  assert.equal(
    edgeCrossesBlockedNode(
      'MN_N_L1_TOP',
      'TOP_W_FLUSH_APPROACH',
      blockedNodes
    ),
    'TOP_W_FLUSH_E'
  );
  assert.equal(
    edgeCrossesBlockedNode(
      'MN_N_L2_TOP',
      'TOP_W_FLUSH_APPROACH',
      blockedNodes
    ),
    'TOP_W_FLUSH_E'
  );
  assert.equal(
    validateNtsaRoute(route, 'TOP_W_POST', blockedNodes, 'saloon', true).isValid,
    false
  );
});

test('solver does not return a route that can only bypass a blocked node', () => {
  const blockedNodes = ['TOP_W_FLUSH_E'];
  const route = findShortestValidNtsaRoute(
    'TOP_W_JCT_N',
    'TOP_W_POST',
    blockedNodes,
    'saloon',
    true
  );

  assert.equal(route, null);
});

test('Rule 3 solver still uses controlled parking when road routes are blocked', () => {
  const route = findShortestValidNtsaRoute(
    'MN_N_L1_EXIT',
    'SIDE_S_BOT',
    ['TOP_W_FLUSH_APPROACH', 'RA_NE_L4'],
    'saloon',
    true
  );

  assert.ok(route);
  assert.ok(route.includes('AP_EXIT_E'));
  assert.ok(route.includes('AP_ENTRY'));
});

test('does not block an edge when the closed node lies beyond its endpoint', () => {
  assert.equal(
    edgeCrossesBlockedNode('TOP_W_JCT_N', 'TOP_W_FLUSH_E', ['TOP_W_FLUSH_W']),
    null
  );
});
