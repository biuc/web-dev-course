const data = [
  ['html', 'HTML 基础', '语义结构与表单', [
    ['表示网页主要内容的语义化元素是？', ['<main>', '<aside>', '<footer>', '<nav>'], 0, '<main> 表示当前文档的主要内容。'],
    ['为一张承载信息的图片提供文本替代，应使用哪个属性？', ['title', 'alt', 'srcset', 'loading'], 1, 'alt 提供图片的文本替代，辅助技术也可以读取它。'],
    ['如何让标签与 id 为 email 的输入框关联？', ['<label name="email">', '<label id="email">', '<label for="email">', '<label type="email">'], 2, 'label 的 for 属性要与输入框的 id 匹配。'],
    ['关于页面导航，下列哪些做法合适？', ['链接文字能反映目的地', '把可交互链接都换成普通 div', '使用 nav 标注主要导航', '把键盘焦点样式全部移除'], [0, 2], '清晰的链接名称和 nav 地标有助于用户理解页面结构。'],
    ['button 位于表单内，且未指定 type 时，一般会作为提交按钮。', null, 0, '表单中的原生 button 默认用于提交。普通操作按钮应写 type="button"。'],
    ['声明网页采用现代 HTML 文档模式时，应该写什么？', ['<meta html>', '<html5>', '<?html?>', '<!doctype html>'], 3, '<!doctype html> 放在页面开头，促使浏览器使用标准模式。'],
  ]],
  ['css', 'CSS 布局', '盒模型与响应式', [
    ['box-sizing: border-box 时，声明的 width 包含哪些内容？', ['内容、内边距和边框', '内容、内边距和外边距', '只包含内容', '只包含边框和内边距'], 0, 'border-box 将 padding 和 border 计入声明宽度，不包括 margin。'],
    ['在默认横向主轴的 Flex 布局中，哪个属性用于水平分配剩余空间？', ['align-items', 'justify-content', 'align-self', 'flex-wrap'], 1, 'justify-content 沿主轴分配空间；默认 flex-direction 为 row。'],
    ['CSS Grid 适合同时控制行和列。', null, 0, 'Grid 是二维布局系统，可以同时声明行轨道和列轨道。'],
    ['想在视口不超过 600px 时改变列数，应使用哪条规则？', ['@media (min-width: 600px)', '@supports (width: 600px)', '@media (max-width: 600px)', '@keyframes width'], 2, 'max-width 媒体条件在视口宽度小于或等于该值时成立。'],
    ['哪些规则能帮助长文件名在窄容器中换行？', ['overflow-wrap: anywhere', 'white-space: nowrap', 'word-break: break-all', 'height: 0'], [0, 2], '这两条规则允许无法正常断行的长字符串折行，使用时应考虑阅读体验。'],
    ['以下哪个单位相对于根元素的字号？', ['px', 'vw', 'em', 'rem'], 3, 'rem 以根元素 html 的字体大小为基准。'],
  ]],
  ['js', 'JavaScript', '语言与浏览器交互', [
    ['Array.prototype.map() 的返回值是什么？', ['映射后的新数组', '原数组长度', '满足条件的第一个元素', '没有返回值'], 0, 'map 返回每个元素经回调处理后的新数组。'],
    ['下面哪个存储接口通常能在页面刷新后保留字符串数据？', ['临时局部变量', 'localStorage', '函数参数', 'DOM 事件对象'], 1, 'localStorage 按站点来源保存字符串，通常可在刷新后读回。'],
    ['fetch 收到 HTTP 404 时，通常仍会返回 Response 对象。', null, 0, '应检查 response.ok 或 response.status，不能只依赖 catch 捕获 HTTP 错误码。'],
    ['移除重复的基本类型值时，哪些方式可行？', ['[...new Set(values)]', 'values.slice()', 'values.filter((v, i) => values.indexOf(v) === i)', 'values.reverse()'], [0, 2], 'Set 能去重。对常见基本类型值，按首次出现位置过滤也可以去重。'],
    ['可用哪个表达式把 JSON 字符串转换成 JavaScript 值？', ['JSON.stringify(text)', 'String(text)', 'JSON.parse(text)', 'Object.keys(text)'], 2, 'JSON.parse 解析合法 JSON；输入非法时会抛出异常。'],
    ['哪个方法会建立一个新数组，只保留满足条件的元素？', ['find', 'some', 'reduceRight', 'filter'], 3, 'filter 对每个元素判断条件，并把通过的元素放入新数组。'],
  ]],
  ['vue', 'Vue 3', '组件与响应式', [
    ['在 Vue 3 的普通 JavaScript 代码中，如何读取 ref 创建的值？', ['value.value', 'value.ref', 'value.get()', 'value.$data'], 0, '假设变量名是 value，脚本中通过 .value 访问其内部值。模板中通常自动解包。'],
    ['子组件通知父组件发生了某件事，通常使用什么？', ['直接覆盖 props', '发出自定义事件', '修改 document.title', '重新挂载应用'], 1, '子组件可使用 defineEmits 声明并发出事件，由父组件监听。'],
    ['使用 v-for 渲染可排序的题目列表时，应给每项绑定稳定的 key。', null, 0, '以题目唯一 ID 作为 key，可以帮助 Vue 识别列表元素。'],
    ['哪些做法适合从响应式答案列表得出已答题数？', ['使用 computed 派生', '手动查询每个 DOM 节点', '根据响应式列表内容计算', '把结果写成固定常量'], [0, 2], '派生数据可以用 computed 从真实答案状态计算，避免双份数据不同步。'],
    ['哪个组件用于显示当前路由对应的页面？', ['RouterLink', 'Transition', 'RouterView', 'KeepAlive'], 2, 'RouterView 渲染当前匹配到的路由组件，RouterLink 用于导航。'],
    ['哪个指令适合把输入框的值与响应式状态双向绑定？', ['v-once', 'v-if', 'v-html', 'v-model'], 3, 'v-model 封装了值绑定与输入事件更新。'],
  ]],
]

export const builtInBanks = data.map(([id, title, subtitle, rows]) => ({
  id, title, subtitle, theme: id, builtIn: true,
  questions: rows.map(([stem, options, answers, explanation], index) => ({
    id: `${id}-${index + 1}`, stem, options: options ?? ['正确', '错误'], explanation,
    answers: Array.isArray(answers) ? answers : [answers],
    type: !options ? 'boolean' : Array.isArray(answers) ? 'multiple' : 'single',
  })),
}))

export const featuredBank = {
  id: 'web-basics', title: 'Web 前端综合测试', theme: 'web', builtIn: true,
  questions: builtInBanks.flatMap((bank) => bank.questions.slice(0, 3)),
}
