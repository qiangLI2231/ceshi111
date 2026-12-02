import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'index.html');
const outDir = path.join(root, 'dist');
const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function parseData(html) {
  const match = html.match(/<script type="application\/json" id="app-data">([\s\S]*?)<\/script>/);
  assert(match, '找不到 app-data 数据块');
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    throw new Error('app-data JSON 解析失败：' + error.message);
  }
}

async function main() {
  const html = await fs.readFile(sourcePath, 'utf8');
  const data = parseData(html);

  assert(html.includes('<title>'), '缺少页面标题');
  assert(html.includes('id="loginScreen"'), '缺少登录页');
  assert(html.split('class="passcode-box"').length - 1 === 8, '密码输入格不是 8 个');
  assert(html.includes('id="radarChart"'), '缺少六维能力图');
  assert(html.includes('id="adviceList"'), '缺少短板建议');
  assert(!/<script[^>]+src=/i.test(html), '不应存在外部脚本依赖');

  assert(data.questions.length === 40, '题目数量不是 40');
  assert(data.results.length >= 14, '天赋结果少于 14 种');
  assert(data.dimensions.length === 6, '能力维度不是 6 个');
  assert(data.questions.filter((q) => q.visual).length === 5, '看图题不是 5 道');

  for (const [index, question] of data.questions.entries()) {
    assert(Array.isArray(question.options), `第 ${index + 1} 题缺少选项`);
    assert(question.options.length >= 4 && question.options.length <= 6, `第 ${index + 1} 题选项数量不在 4-6 之间`);
    for (const option of question.options) {
      assert(option.text && option.p && option.s, `第 ${index + 1} 题存在不完整选项`);
    }
  }

  for (const result of data.results) {
    for (const field of ['talent', 'why', 'deep', 'manual', 'roles', 'traits', 'egg']) {
      assert(result[field], `结果 ${result.id} 缺少字段 ${field}`);
    }
    assert(Array.isArray(result.manual) && result.manual.length === 3, `结果 ${result.id} 的使用说明不完整`);
    assert(Array.isArray(result.traits) && result.traits.length >= 4, `结果 ${result.id} 的特质少于 4 个`);
  }

  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
  await fs.writeFile(path.join(outDir, '.nojekyll'), '', 'utf8');

  const sha256 = crypto.createHash('sha256').update(html).digest('hex');
  const buildInfo = {
    name: pkg.name,
    version: pkg.version,
    builtAt: new Date().toISOString(),
    source: 'index.html',
    output: 'dist/index.html',
    bytes: Buffer.byteLength(html),
    sha256,
    counts: {
      questions: data.questions.length,
      visualQuestions: data.questions.filter((q) => q.visual).length,
      results: data.results.length,
      dimensions: data.dimensions.length
    }
  };
  await fs.writeFile(path.join(outDir, 'build-info.json'), JSON.stringify(buildInfo, null, 2) + '\n', 'utf8');

  console.log('Build complete');
  console.log('  output   dist/index.html');
  console.log('  bytes    ' + buildInfo.bytes);
  console.log('  sha256   ' + sha256);
  console.log('  content  ' + data.questions.length + ' 题 / ' + data.questions.filter((q) => q.visual).length + ' 道看图题 / ' + data.results.length + ' 种天赋 / ' + data.dimensions.length + ' 个维度');
}

main().catch((error) => {
  console.error('[build] ' + error.message);
  process.exit(1);
});
