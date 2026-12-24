import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const source = fs.readFileSync(new URL('../src/services/mock/CurlProcessService.js', import.meta.url), 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/^export /gm, '')
const { curl2Json, buildCurlCommand, pasteCurl2Request } = vm.runInNewContext(
  source + '\n;({ curl2Json, buildCurlCommand, pasteCurl2Request })', {
    URL,
    getMockUrl: path => 'https://example.com' + path,
    extractQueryParams: () => ({}),
    preProcessParams: () => []
  })

test('解析带引号和不带引号的 cURL 方法', () => {
  for (const option of ["-X 'patch'", '-X "patch"', '-X PATCH', "--request 'patch'"]) {
    assert.equal(curl2Json(`curl ${option} https://example.com/test`).method, 'PATCH')
  }
})

for (const shell of ['bash', 'cmd']) {
  test(`${shell} 复制并粘贴请求时方法不带引号`, async () => {
    const command = await buildCurlCommand({ method: 'GET' }, '/test', shell)
    const request = {}
    assert.equal(pasteCurl2Request(request, command), true)
    assert.equal(request.method, 'GET')
    assert.equal(request.requestPath, '/test')
  })
}
