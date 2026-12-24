import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const source = fs.readFileSync(new URL('../src/services/mock/CurlProcessService.js', import.meta.url), 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/^export /gm, '')
const { curl2Json, buildCurlCommand, pasteCurl2Request, extendCurlParams } = vm.runInNewContext(
  source + '\n;({ curl2Json, buildCurlCommand, pasteCurl2Request, extendCurlParams })', {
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

test('调试窗口粘贴 cURL 后更新参数和请求头，保留当前接口方法', () => {
  const target = { value: { method: 'GET' } }
  const parsed = extendCurlParams(target, "curl 'https://example.com/test?id=42' -X 'GET' -H 'Accept: text/plain'")
  assert.equal(parsed.method, 'GET')
  assert.equal(target.value.method, 'GET')
  assert.equal(target.value.requestParams[0].value, '42')
  assert.equal(target.value.headerParams[0].value, 'text/plain')
})

test('编辑弹窗重新粘贴 cURL 后更新已有参数并保留认证配置', () => {
  const request = {
    proxyUrlParams: [{ enabled: false, value: 'https://dev.example.com' }, { enabled: true, name: 'test', value: 'https://old.example.com' }],
    mockParams: JSON.stringify({ requestParams: [{ name: 'old' }], authContent: { authType: 'none' } })
  }
  pasteCurl2Request(request, "curl 'https://example.com/test?id=42' -X 'POST' -d 'new body'")
  const params = JSON.parse(request.mockParams)
  assert.equal(request.method, 'POST')
  assert.deepEqual(request.proxyUrlParams, [
    { enabled: false, value: 'https://dev.example.com' },
    { enabled: true, name: 'test', value: 'https://example.com' }
  ])
  assert.equal(params.requestParams[0].name, 'id')
  assert.equal(params.requestBody, 'new body')
  assert.equal(params.authContent.authType, 'none')
})

test('无 URL 的 cURL 不覆盖两个弹窗中的参数', () => {
  const target = { value: { requestParams: [{ name: 'old' }] } }
  const request = { method: 'POST', mockParams: JSON.stringify(target.value) }
  const before = { ...request }
  extendCurlParams(target, 'curl -X GET')
  pasteCurl2Request(request, 'curl -X GET')
  assert.deepEqual(request, before)
  assert.equal(JSON.stringify(target.value), before.mockParams)
})

for (const shell of ['bash', 'cmd']) {
  test(`${shell} 复制并粘贴请求时方法不带引号`, async () => {
    const command = await buildCurlCommand({ method: 'GET' }, '/test', shell)
    const request = { proxyUrlParams: [] }
    assert.equal(pasteCurl2Request(request, command), true)
    assert.equal(request.method, 'GET')
    assert.equal(request.requestPath, '/test')
    assert.equal(request.proxyUrlParams[0].value, 'https://example.com')
    assert.equal(request.proxyUrlParams[0].enabled, true)
  })
}
