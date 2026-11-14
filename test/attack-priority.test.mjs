import {test} from 'node:test';
import assert from 'node:assert/strict';
import {executeBotCard} from '../src/bots.js';
import {validateGame} from '../src/model.js';
import {position} from './fixtures.mjs';

function redsAttackPosition() {
  const g=position({humans:['s'],phase:2});
  Object.assign(g.board.hel,{rI:3,sI:3,caps:{r:['train'],s:['officer']}});
  Object.assign(g.board.tam,{rI:3,sI:3,caps:{r:['cannon'],s:['officer']}});
  g.rng=2;
  return g;
}

function attack(g,f,card) {
  validateGame(g);
  const log=[];
  assert.equal(executeBotCard(g,f,card,1,log).n,1);
  validateGame(g);
  return log;
}

test('Limited #52 rolls a tie between equal Senate Capability targets before combat',()=>{
  const g=redsAttackPosition();
  const log=attack(g,'r',52);
  assert.deepEqual(log.filter(line=>line.includes('Random Spaces Map')),['§8.6 Random Spaces Map · 65 → Tampere']);
  assert(log.includes('Attack in Tampere · rolled 2'));
  assert.equal(g.board.tam.sI,1);
  assert.equal(g.board.hel.sI,3);
});

test('Limited #52 still prefers a defending Senate Train in its Capability target priority',()=>{
  const g=redsAttackPosition();
  g.board.tam.caps.s=['train'];
  const log=attack(g,'r',52);
  assert(log.includes('Attack in Tampere · rolled 6'));
  assert(log.every(line=>!line.includes('Random Spaces Map')));
});

test('Limited #58 rolls a tie between equal approaches to uncontrolled Towns',()=>{
  const g=position({humans:['r'],phase:2});
  Object.assign(g.board.mik,{sI:4,caps:{r:[],s:['train']}});
  g.board.ham.rI=1;
  g.board.kuo.rI=1;
  g.rng=0;
  const log=attack(g,'s',58);
  assert.deepEqual(log.filter(line=>line.includes('Random Spaces Map')),['§8.6 Random Spaces Map · 32 → Kuopion lääni']);
  assert(log.includes('Attack in Kuopion lääni · rolled 5'));
  assert.equal(g.board.kuo.rI,0);
  assert.equal(g.board.ham.rI,1);
});

test('Limited #58 uses its Town priority for a Train Attack into a Town with Reds Cells',()=>{
  const g=position({humans:['r'],phase:2});
  Object.assign(g.board.uus,{sI:4,caps:{r:[],s:['train']}});
  g.board.hel.u=1;
  g.board.tur.rI=1;
  g.rng=2;
  const log=attack(g,'s',58);
  assert(log.includes('Attack in Turku · rolled 6'));
  assert.equal(g.board.hel.sI,0);
});

for(const {f,card,cap} of [{f:'r',card:52,cap:'cannon'},{f:'s',card:58,cap:'officer'}]) {
  test('Limited #'+card+' still prefers higher Population among tied Town targets',()=>{
    const g=position({humans:['m'],phase:2});
    for(const id of ['hel','tam']) {
      Object.assign(g.board[id],{rI:3,sI:3});
      g.board[id].caps[f]=[cap];
    }
    g.rng=2;
    const log=attack(g,f,card);
    assert(log.includes('Attack in Helsinki · rolled 6'));
    assert(log.every(line=>!line.includes('Random Spaces Map')));
  });
}
