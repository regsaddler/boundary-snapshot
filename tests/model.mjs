// Exercise the exact models embedded in the two offline pages, not separate copies.
// Treat these pages as trusted project source. Node's vm is not a security sandbox.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

export function sourceOf(file) {
  const page = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  for (const tag of ['style', 'script']) {
    const blocks = [...page.matchAll(new RegExp('<' + tag + '>([^]*?)</' + tag + '>', 'g'))];
    assert.equal(blocks.length, 1);
    const hash = createHash('sha256').update(blocks[0][1]).digest('base64');
    assert.ok(page.includes(tag + "-src 'sha256-" + hash + "'"), 'unexpected ' + tag);
  }
  const code = page.split('<script>')[1].split('</script>')[0].split('\n\n(() => {');
  assert.equal(code.length, 2);
  return code[0];
}

export function model(source) {
  const target = {};
  vm.compileFunction(source, ['module'])(target);
  return target.exports;
}
