import type { LanguageCode } from '../types/account';

export interface PhraseTranslations {
  es: string;
  ru: string;
  zh: string;
}

/**
 * Exhaustive, type-safe phrasebook covering every secondary view, modal, tooltip,
 * confirmation prompt, and default system label across HaruOs.
 *
 * English (`en`) is the key itself (with optional `{var}` placeholders).
 */
export const PHRASEBOOK = {
  // =========================================================================
  // ACCOUNT / NATIVE MACOS DISK SYNC
  // =========================================================================
  'macOS Disk Sync Active': {
    es: 'Sincronización local en macOS activa',
    ru: 'Локальная синхронизация macOS активна',
    zh: 'macOS 本地磁盘同步已启用',
  },
  'Open in Finder': {
    es: 'Abrir en Finder',
    ru: 'Открыть в Finder',
    zh: '在访达中打开',
  },
  'Expand Sidebar': { es: 'Expandir barra lateral', ru: 'Развернуть панель', zh: '展开侧边栏' },
  'Primary modules': { es: 'Módulos principales', ru: 'Основные модули', zh: '主要模块' },
  'Language': { es: 'Idioma', ru: 'Язык', zh: '语言' },
  'During this period, days with recorded movement were associated with an average check-in energy of {active}/10, compared to {inactive}/10 on days without movement.': {
    es: 'Durante este período, los días con movimiento registrado se asociaron con una energía promedio de {active}/10, frente a {inactive}/10 en días sin movimiento.',
    ru: 'За этот период дни с зафиксированной активностью сопровождались средней энергией {active}/10 против {inactive}/10 в дни без активности.',
    zh: '本周期内，有运动记录的日子平均打卡能量为 {active}/10，而无运动记录的日子为 {inactive}/10。',
  },
  'During this period, check-ins following nights with 7+ hours of sleep averaged {high}/10 mental noise, compared to {low}/10 after nights under 7 hours.': {
    es: 'Durante este período, los registros tras noches con 7+ horas de sueño promediaron {high}/10 de ruido mental, frente a {low}/10 tras noches con menos de 7 horas.',
    ru: 'За этот период после сна от 7 часов средний ментальный шум составил {high}/10 против {low}/10 после сна менее 7 часов.',
    zh: '本周期内，睡眠达到 7 小时以上后的打卡平均心理噪音为 {high}/10，而睡眠不足 7 小时后为 {low}/10。',
  },

  // =========================================================================
  // RELATIVE TIME & DATES
  // =========================================================================
  'Today': { es: 'Hoy', ru: 'Сегодня', zh: '今天' },
  'Yesterday': { es: 'Ayer', ru: 'Вчера', zh: '昨天' },
  'just now': { es: 'justo ahora', ru: 'только что', zh: '刚刚' },
  '1 minute ago': { es: 'hace 1 minuto', ru: '1 минуту назад', zh: '1 分钟前' },
  '{n} minutes ago': { es: 'hace {n} minutos', ru: '{n} мин. назад', zh: '{n} 分钟前' },
  '1 hour ago': { es: 'hace 1 hora', ru: '1 час назад', zh: '1 小时前' },
  '{n} hours ago': { es: 'hace {n} horas', ru: '{n} ч. назад', zh: '{n} 小时前' },
  'yesterday': { es: 'ayer', ru: 'вчера', zh: '昨天' },
  '{n} days ago': { es: 'hace {n} días', ru: '{n} дн. назад', zh: '{n} 天前' },

  // =========================================================================
  // NOTES MODULE (Sidebar, FolderTree, NotesList, Editor)
  // =========================================================================
  'Haru Notes': { es: 'Notas Haru', ru: 'Заметки Haru', zh: 'Haru 笔记' },
  'New Folder': { es: 'Nueva carpeta', ru: 'Новая папка', zh: '新建文件夹' },
  'Folder name...': { es: 'Nombre de la carpeta...', ru: 'Название папки...', zh: '文件夹名称...' },
  'Subfolder name...': { es: 'Nombre de la subcarpeta...', ru: 'Название подпапки...', zh: '子文件夹名称...' },
  'Create Root Folder': { es: 'Crear carpeta principal', ru: 'Создать корневую папку', zh: '创建根文件夹' },
  'Toggle sidebar (Cmd+Alt+S)': { es: 'Alternar barra lateral (Cmd+Alt+S)', ru: 'Скрыть/показать панель (Cmd+Alt+S)', zh: '切换侧边栏 (Cmd+Alt+S)' },
  'Switch to Light Mode': { es: 'Cambiar a modo claro', ru: 'Переключить на светлую тему', zh: '切换至浅色模式' },
  'Switch to Dark Mode': { es: 'Cambiar a modo oscuro', ru: 'Переключить на тёмную тему', zh: '切换至深色模式' },
  'Export all notes (JSON backup)': { es: 'Exportar todas las notas (copia JSON)', ru: 'Экспортировать все заметки (JSON)', zh: '导出所有笔记（JSON 备份）' },
  'Import notes backup': { es: 'Importar copia de notas', ru: 'Импортировать резервную копию', zh: '导入笔记备份' },
  'Could not parse the notes backup file.': {
    es: 'No se pudo leer el archivo de respaldo de notas.',
    ru: 'Не удалось прочитать файл резервной копии заметок.',
    zh: '无法解析笔记备份文件。',
  },
  'Add subfolder inside': { es: 'Añadir subcarpeta', ru: 'Добавить подпапку', zh: '添加子文件夹' },
  'Folder options': { es: 'Opciones de carpeta', ru: 'Параметры папки', zh: '文件夹选项' },
  'New Subfolder': { es: 'Nueva subcarpeta', ru: 'Новая подпапка', zh: '新建子文件夹' },
  'Rename': { es: 'Renombrar', ru: 'Переименовать', zh: '重命名' },
  'Delete Folder': { es: 'Eliminar carpeta', ru: 'Удалить папку', zh: '删除文件夹' },
  'Delete this folder and its subfolders? Notes will be moved to Quick Notes.': {
    es: '¿Eliminar esta carpeta y sus subcarpetas? Las notas se moverán a Notas Rápidas.',
    ru: 'Удалить эту папку и её подпапки? Заметки будут перемещены в «Быстрые заметки».',
    zh: '确定要删除此文件夹及其子文件夹吗？笔记将被移至“快速笔记”。',
  },
  'All Notes': { es: 'Todas las notas', ru: 'Все заметки', zh: '所有笔记' },
  'Pinned Notes': { es: 'Notas fijadas', ru: 'Закреплённые', zh: '已置顶笔记' },
  'Folder': { es: 'Carpeta', ru: 'Папка', zh: '文件夹' },
  'New Note': { es: 'Nueva nota', ru: 'Новая заметка', zh: '新建笔记' },
  'New Note (Cmd+N)': { es: 'Nueva nota (Cmd+N)', ru: 'Новая заметка (Cmd+N)', zh: '新建笔记 (Cmd+N)' },
  'Search all notes...': { es: 'Buscar en todas las notas...', ru: 'Поиск по всем заметкам...', zh: '搜索所有笔记...' },
  'No Notes Found': { es: 'No se encontraron notas', ru: 'Заметки не найдены', zh: '未找到笔记' },
  'Try a different search query': { es: 'Prueba con otra búsqueda', ru: 'Попробуйте другой поисковый запрос', zh: '请尝试其他搜索关键词' },
  'Click "+ New Note" above to write your first note': {
    es: 'Haz clic en "Nueva nota" arriba para escribir tu primera nota',
    ru: 'Нажмите «Новая заметка» выше, чтобы создать первую заметку',
    zh: '点击上方的“新建笔记”开始记录你的第一条笔记',
  },
  'Pinned': { es: 'Fijadas', ru: 'Закреплённые', zh: '已置顶' },
  'Notes': { es: 'Notas', ru: 'Заметки', zh: '笔记' },
  'Note': { es: 'Nota', ru: 'Заметка', zh: '笔记' },
  'Untitled Note': { es: 'Nota sin título', ru: 'Без названия', zh: '无标题笔记' },
  'No additional text': { es: 'Sin texto adicional', ru: 'Нет дополнительного текста', zh: '无附加文本' },
  'Unpin note': { es: 'Desfijar nota', ru: 'Открепить заметку', zh: '取消置顶' },
  'Pin note to top': { es: 'Fijar nota arriba', ru: 'Закрепить сверху', zh: '置顶笔记' },
  'Delete note': { es: 'Eliminar nota', ru: 'Удалить заметку', zh: '删除笔记' },
  'Delete this note?': { es: '¿Eliminar esta nota?', ru: 'Удалить эту заметку?', zh: '确定要删除这条笔记吗？' },
  'No Note Selected': { es: 'Ninguna nota seleccionada', ru: 'Заметка не выбрана', zh: '未选择笔记' },
  'Select a note from the column on the left or create a new note to start writing.': {
    es: 'Selecciona una nota en la columna izquierda o crea una nueva para empezar a escribir.',
    ru: 'Выберите заметку в левой колонке или создайте новую, чтобы начать писать.',
    zh: '请从左侧列表选择一条笔记，或新建一条笔记开始书写。',
  },
  'Uncategorized': { es: 'Sin categoría', ru: 'Без категории', zh: '未分类' },
  'Move Note To Folder': { es: 'Mover nota a carpeta', ru: 'Переместить в папку', zh: '将笔记移至文件夹' },
  'Edit': { es: 'Editar', ru: 'Редактор', zh: '编辑' },
  'Split': { es: 'Dividido', ru: 'Сплит', zh: '分屏' },
  'Preview': { es: 'Vista previa', ru: 'Просмотр', zh: '预览' },
  'Heading 3': { es: 'Título 3', ru: 'Заголовок 3', zh: '三级标题' },
  'Strikethrough (Cmd+Shift+X)': { es: 'Tachado (Cmd+Shift+X)', ru: 'Зачёркнутый (Cmd+Shift+X)', zh: '删除线 (Cmd+Shift+X)' },
  'Inline Code (Cmd+E)': { es: 'Código en línea (Cmd+E)', ru: 'Встроенный код (Cmd+E)', zh: '行内代码 (Cmd+E)' },
  'Link (Cmd+K)': { es: 'Enlace (Cmd+K)', ru: 'Ссылка (Cmd+K)', zh: '链接 (Cmd+K)' },
  'Insert Table (Cmd+Shift+T)': { es: 'Insertar tabla (Cmd+Shift+T)', ru: 'Вставить таблицу (Cmd+Shift+T)', zh: '插入表格 (Cmd+Shift+T)' },
  'Insert Image': { es: 'Insertar imagen', ru: 'Вставить изображение', zh: '插入图片' },
  'Copy Markdown': { es: 'Copiar Markdown', ru: 'Копировать Markdown', zh: '复制 Markdown' },
  'Keyboard Shortcuts': { es: 'Atajos de teclado', ru: 'Горячие клавиши', zh: '快捷键' },
  'Text formatting': { es: 'Formato de texto', ru: 'Форматирование текста', zh: '文本格式' },
  'Headings': { es: 'Títulos', ru: 'Заголовки', zh: '标题' },
  'Inline style': { es: 'Estilo en línea', ru: 'Стиль текста', zh: '行内样式' },
  'Lists & blocks': { es: 'Listas y bloques', ru: 'Списки и блоки', zh: '列表与区块' },
  'Insert & tools': { es: 'Insertar y herramientas', ru: 'Вставка и инструменты', zh: '插入与工具' },
  'strikethrough': { es: 'tachado', ru: 'зачёркнутый', zh: '删除线文本' },
  'link text': { es: 'texto del enlace', ru: 'текст ссылки', zh: '链接文本' },
  'Header': { es: 'Columna', ru: 'Заголовок', zh: '表头' },
  'Cell': { es: 'Celda', ru: 'Ячейка', zh: '单元格' },
  'Note table': { es: 'Tabla de la nota', ru: 'Таблица заметки', zh: '笔记表格' },
  'Add row': { es: 'Añadir fila', ru: 'Добавить строку', zh: '添加行' },
  'Remove row': { es: 'Quitar fila', ru: 'Удалить строку', zh: '删除行' },
  'Add column': { es: 'Añadir columna', ru: 'Добавить столбец', zh: '添加列' },
  'Remove column': { es: 'Quitar columna', ru: 'Удалить столбец', zh: '删除列' },
  'Click any cell to edit': { es: 'Haz clic en cualquier celda para editar', ru: 'Нажмите на ячейку для правки', zh: '点击任意单元格即可编辑' },
  'Insert table ({rows} × {cols})': { es: 'Insertar tabla ({rows} × {cols})', ru: 'Вставить таблицу ({rows} × {cols})', zh: '插入表格（{rows} × {cols}）' },
  'Select table dimensions': { es: 'Elige las dimensiones de la tabla', ru: 'Выберите размер таблицы', zh: '选择表格尺寸' },
  'Image': { es: 'Imagen', ru: 'Изображение', zh: '图片' },
  'Zoom image': { es: 'Ampliar imagen', ru: 'Увеличить изображение', zh: '放大图片' },
  'Close': { es: 'Cerrar', ru: 'Закрыть', zh: '关闭' },
  'Copy': { es: 'Copiar', ru: 'Копировать', zh: '复制' },
  'Copied': { es: 'Copiado', ru: 'Скопировано', zh: '已复制' },
  'Image saved & inserted': { es: 'Imagen guardada e insertada', ru: 'Изображение сохранено и вставлено', zh: '图片已保存并插入' },
  'Failed to save image': { es: 'Error al guardar la imagen', ru: 'Не удалось сохранить изображение', zh: '保存图片失败' },
  'Pasted formatted Markdown': { es: 'Pegado en formato Markdown', ru: 'Вставлено в формате Markdown', zh: '已按 Markdown 格式粘贴' },
  'Markdown copied to clipboard': { es: 'Markdown copiado al portapapeles', ru: 'Markdown скопирован в буфер', zh: 'Markdown 已复制到剪贴板' },
  'Table inserted': { es: 'Tabla insertada', ru: 'Таблица вставлена', zh: '已插入表格' },
  'Drop image to insert into note': { es: 'Suelta la imagen para insertarla en la nota', ru: 'Перетащите изображение для вставки', zh: '拖放图片即可插入笔记' },
  'Live Preview': { es: 'Vista en vivo', ru: 'Живой просмотр', zh: '实时预览' },
  'Paste images (⌘V), Markdown, or rich text • Shortcuts: ⌘B, ⌘I, ⌘K, ⌘E, ⌘⇧T (table), ⌘\\ (split)': {
    es: 'Pega imágenes (⌘V), Markdown o texto con formato • Atajos: ⌘B, ⌘I, ⌘K, ⌘E, ⌘⇧T (tabla), ⌘\\ (dividido)',
    ru: 'Вставляйте картинки (⌘V), Markdown или текст • Клавиши: ⌘B, ⌘I, ⌘K, ⌘E, ⌘⇧T (таблица), ⌘\\ (сплит)',
    zh: '支持粘贴图片 (⌘V)、Markdown 或富文本 • 快捷键：⌘B、⌘I、⌘K、⌘E、⌘⇧T（表格）、⌘\\（分屏）',
  },
  'Bold': { es: 'Negrita', ru: 'Жирный', zh: '加粗' },
  'Italic': { es: 'Cursiva', ru: 'Курсив', zh: '斜体' },
  'Strikethrough': { es: 'Tachado', ru: 'Зачёркнутый', zh: '删除线' },
  'Inline Code': { es: 'Código en línea', ru: 'Встроенный код', zh: '行内代码' },
  'Insert Link': { es: 'Insertar enlace', ru: 'Вставить ссылку', zh: '插入链接' },
  'Insert Table': { es: 'Insertar tabla', ru: 'Вставить таблицу', zh: '插入表格' },
  'Toggle Preview': { es: 'Alternar vista previa', ru: 'Переключить просмотр', zh: '切换预览' },
  'Toggle Split View': { es: 'Alternar vista dividida', ru: 'Переключить сплит-режим', zh: '切换分屏视图' },
  'Paste Plain Text': { es: 'Pegar solo texto', ru: 'Вставить без формата', zh: '粘贴为纯文本' },
  'Indent / Outdent': { es: 'Indentar / Desindentar', ru: 'Отступ / Уменьшить отступ', zh: '增加 / 减少缩进' },
  'Paste Image': { es: 'Pegar imagen', ru: 'Вставить изображение', zh: '粘贴图片' },
  'Attached Images': { es: 'Imágenes adjuntas', ru: 'Прикреплённые изображения', zh: '已附加图片' },
  'Click Preview or Split to view formatted note': {
    es: 'Usa Vista previa o Dividido para ver el formato',
    ru: 'Нажмите «Просмотр» или «Сплит» для форматирования',
    zh: '点击“预览”或“分屏”查看排版效果',
  },
  'Saved': { es: 'Guardado', ru: 'Сохранено', zh: '已保存' },
  'Saving...': { es: 'Guardando...', ru: 'Сохранение...', zh: '保存中...' },
  'Unpin Note': { es: 'Desfijar nota', ru: 'Открепить заметку', zh: '取消置顶' },
  'Pin Note': { es: 'Fijar nota', ru: 'Закрепить заметку', zh: '置顶笔记' },
  'Delete Note': { es: 'Eliminar nota', ru: 'Удалить заметку', zh: '删除笔记' },
  'Heading 1': { es: 'Título 1', ru: 'Заголовок 1', zh: '一级标题' },
  'Heading 2': { es: 'Título 2', ru: 'Заголовок 2', zh: '二级标题' },
  'Bold (Cmd+B)': { es: 'Negrita (Cmd+B)', ru: 'Жирный (Cmd+B)', zh: '加粗 (Cmd+B)' },
  'Italic (Cmd+I)': { es: 'Cursiva (Cmd+I)', ru: 'Курсив (Cmd+I)', zh: '斜体 (Cmd+I)' },
  'Checklist Item': { es: 'Elemento de lista de tareas', ru: 'Пункт чек-листа', zh: '待办事项' },
  'Bullet List': { es: 'Lista con viñetas', ru: 'Маркированный список', zh: '无序列表' },
  'Numbered List': { es: 'Lista numerada', ru: 'Нумерованный список', zh: '有序列表' },
  'Quote Block': { es: 'Cita', ru: 'Цитата', zh: '引用块' },
  'Code Block': { es: 'Bloque de código', ru: 'Блок кода', zh: '代码块' },
  'Horizontal Divider': { es: 'Separador horizontal', ru: 'Разделитель', zh: '水平分割线' },
  'bold text': { es: 'texto en negrita', ru: 'жирный текст', zh: '加粗文本' },
  'italic text': { es: 'texto en cursiva', ru: 'курсивный текст', zh: '斜体文本' },
  'Task to do': { es: 'Tarea pendiente', ru: 'Задача', zh: '待办任务' },
  'Bullet point': { es: 'Elemento', ru: 'Пункт списка', zh: '列表项' },
  'Numbered point': { es: 'Elemento numerado', ru: 'Нумерованный пункт', zh: '编号项' },
  'Quote': { es: 'Cita', ru: 'Цитата', zh: '引用' },
  'code here': { es: 'código aquí', ru: 'код здесь', zh: '在此输入代码' },
  'Title': { es: 'Título', ru: 'Заголовок', zh: '标题' },
  'Write your note here... Markdown shortcuts like # for headings, - [ ] for checklist, and - for bullet points are supported.': {
    es: 'Escribe tu nota aquí... Compatible con atajos Markdown como # para títulos, - [ ] para tareas y - para viñetas.',
    ru: 'Напишите заметку здесь... Поддерживается Markdown: # для заголовков, - [ ] для чек-листов и - для списков.',
    zh: '在此输入你的笔记... 支持 Markdown 语法，如 # 标题、- [ ] 待办列表和 - 无序列表。',
  },
  '{n} words': { es: '{n} palabras', ru: '{n} слов', zh: '{n} 词' },
  '{n} characters': { es: '{n} caracteres', ru: '{n} симв.', zh: '{n} 字符' },

  // Default Folders (dynamic)
  'Quick Notes': { es: 'Notas rápidas', ru: 'Быстрые заметки', zh: '快速笔记' },
  'Personal': { es: 'Personal', ru: 'Личное', zh: '个人' },
  'Daily Journal': { es: 'Diario', ru: 'Ежедневник', zh: '每日日记' },
  'Life & Ideas': { es: 'Vida e ideas', ru: 'Жизнь и идеи', zh: '生活与想法' },
  'Projects': { es: 'Proyectos', ru: 'Проекты', zh: '项目' },
  'Phase 1: Notes App': { es: 'Fase 1: App de Notas', ru: 'Фаза 1: Заметки', zh: '阶段 1：笔记应用' },

  // =========================================================================
  // STATE MODULE — QuickCheckinView
  // =========================================================================
  '1. States': { es: '1. Estados', ru: '1. Состояния', zh: '1. 状态' },
  '{n} selected': { es: '{n} seleccionados', ru: 'Выбрано: {n}', zh: '已选 {n} 项' },
  'Select all that apply to this moment': {
    es: 'Selecciona todos los que apliquen ahora',
    ru: 'Выберите всё, что подходит сейчас',
    zh: '选择所有符合此刻的状态',
  },
  '2. Core Telemetry': { es: '2. Telemetría central', ru: '2. Базовая телеметрия', zh: '2. 核心遥测' },
  'Physiological & Cognitive Metrics': {
    es: 'Métricas fisiológicas y cognitivas',
    ru: 'Физиологические и когнитивные показатели',
    zh: '生理与认知指标',
  },
  '1 – 10 Scale': { es: 'Escala 1 – 10', ru: 'Шкала 1 – 10', zh: '1 – 10 分制' },
  'Physical and mental stamina': {
    es: 'Resistencia física y mental',
    ru: 'Физическая и ментальная выносливость',
    zh: '身体与心理精力',
  },
  'Chatter, anxiety, or calm focus': {
    es: 'Ruido interno, ansiedad o calma enfocada',
    ru: 'Внутренний шум, тревога или спокойный фокус',
    zh: '杂念、焦虑或平静专注',
  },
  '3. Needs': { es: '3. Necesidades', ru: '3. Потребности', zh: '3. 需求' },
  'What do you feel you need right now?': {
    es: '¿Qué sientes que necesitas ahora mismo?',
    ru: 'Что, как вам кажется, нужно прямо сейчас?',
    zh: '你觉得此刻需要什么？',
  },
  'Select any that apply': {
    es: 'Selecciona las que apliquen',
    ru: 'Выберите подходящие',
    zh: '可多选',
  },
  'Context (Expanded)': { es: 'Contexto (Desplegado)', ru: 'Контекст (раскрыт)', zh: '上下文（已展开）' },
  '+ Add context': { es: '+ Añadir contexto', ru: '+ Добавить контекст', zh: '+ 添加上下文' },
  'Optional: Activity, location, companions, or quick note': {
    es: 'Opcional: Actividad, lugar, compañía o nota breve',
    ru: 'Необязательно: занятие, место, компания или заметка',
    zh: '可选：活动、地点、同行人或简短备注',
  },
  'What are you doing?': { es: '¿Qué estás haciendo?', ru: 'Чем вы занимаетесь?', zh: '你在做什么？' },
  'e.g. Debugging code, lunch break, walk...': {
    es: 'ej. Depurando código, almuerzo, caminata...',
    ru: 'напр. Отладка кода, обед, прогулка...',
    zh: '例如：调试代码、午休、散步...',
  },
  'Where are you?': { es: '¿Dónde estás?', ru: 'Где вы находитесь?', zh: '你在哪里？' },
  'e.g. Desk, living room, transit, cafe...': {
    es: 'ej. Escritorio, sala, transporte, café...',
    ru: 'напр. Рабочий стол, гостиная, дорога, кафе...',
    zh: '例如：书桌前、客厅、通勤中、咖啡馆...',
  },
  'Who are you with?': { es: '¿Con quién estás?', ru: 'С кем вы?', zh: '你和谁在一起？' },
  'e.g. Solo, partner, team, friends...': {
    es: 'ej. Solo, pareja, equipo, amigos...',
    ru: 'напр. Один, с партнёром, командой, друзьями...',
    zh: '例如：独处、伴侣、团队、朋友...',
  },
  'What happened?': { es: '¿Qué ocurrió?', ru: 'Что произошло?', zh: '发生了什么？' },
  'e.g. Finished presentation, noisy call...': {
    es: 'ej. Terminé la presentación, llamada ruidosa...',
    ru: 'напр. Закончил презентацию, шумный созвон...',
    zh: '例如：完成了演示、嘈杂的会议...',
  },
  'Optional Note': { es: 'Nota opcional', ru: 'Заметка (необязательно)', zh: '可选备注' },
  'Raw thought or neutral note without turning it into a project...': {
    es: 'Pensamiento libre o nota neutral sin convertirlo en un proyecto...',
    ru: 'Свободная мысль или нейтральная заметка без превращения в задачу...',
    zh: '记录原始想法或中性观察，不必将其变成任务...',
  },
  'Tags (Press Enter or comma)': {
    es: 'Etiquetas (pulsa Enter o coma)',
    ru: 'Теги (Enter или запятая)',
    zh: '标签（按回车或逗号添加）',
  },
  'e.g. deep-work, meeting, slump...': {
    es: 'ej. foco-profundo, reunión, bajón...',
    ru: 'напр. фокус, встреча, спад...',
    zh: '例如：深度工作、会议、疲惫...',
  },
  'Add tag...': { es: 'Añadir etiqueta...', ru: 'Добавить тег...', zh: '添加标签...' },
  'Record State': { es: 'Registrar estado', ru: 'Записать состояние', zh: '记录状态' },
  'Select one or more states above to enable record.': {
    es: 'Selecciona uno o más estados arriba para activar el registro.',
    ru: 'Выберите одно или несколько состояний выше, чтобы сохранить запись.',
    zh: '请先在上方选择至少一个状态以启用记录。',
  },

  // =========================================================================
  // STATE MODULE — StateTimelineView
  // =========================================================================
  'Chronological Telemetry': { es: 'Telemetría cronológica', ru: 'Хронология телеметрии', zh: '时间线遥测' },
  'State History & Timeline': { es: 'Historial y línea de tiempo de estados', ru: 'История и хронология состояний', zh: '状态历史与时间线' },
  'Reset filters': { es: 'Restablecer filtros', ru: 'Сбросить фильтры', zh: '重置筛选' },
  'Filter': { es: 'Filtrar', ru: 'Фильтр', zh: '筛选' },
  'Primary State': { es: 'Estado principal', ru: 'Основное состояние', zh: '主要状态' },
  'All States': { es: 'Todos los estados', ru: 'Все состояния', zh: '所有状态' },
  'Time of Day': { es: 'Momento del día', ru: 'Время суток', zh: '时段' },
  'All Times': { es: 'Todos los horarios', ru: 'Любое время', zh: '全部时段' },
  'Morning (05:00 - 11:59)': { es: 'Mañana (05:00 - 11:59)', ru: 'Утро (05:00 - 11:59)', zh: '上午 (05:00 - 11:59)' },
  'Afternoon (12:00 - 17:59)': { es: 'Tarde (12:00 - 17:59)', ru: 'День (12:00 - 17:59)', zh: '下午 (12:00 - 17:59)' },
  'Evening (18:00 - 22:59)': { es: 'Noche temprana (18:00 - 22:59)', ru: 'Вечер (18:00 - 22:59)', zh: '傍晚 (18:00 - 22:59)' },
  'Night (23:00 - 04:59)': { es: 'Madrugada (23:00 - 04:59)', ru: 'Ночь (23:00 - 04:59)', zh: '深夜 (23:00 - 04:59)' },
  'Morning': { es: 'Mañana', ru: 'Утро', zh: '上午' },
  'Afternoon': { es: 'Tarde', ru: 'День', zh: '下午' },
  'Evening': { es: 'Noche', ru: 'Вечер', zh: '傍晚' },
  'Night': { es: 'Madrugada', ru: 'Ночь', zh: '深夜' },
  'Min Energy': { es: 'Energía mínima', ru: 'Мин. энергия', zh: '最低能量' },
  'Min Mental Noise': { es: 'Ruido mental mínimo', ru: 'Мин. ментальный шум', zh: '最低心理噪音' },
  'Search context, tags, or notes...': {
    es: 'Buscar contexto, etiquetas o notas...',
    ru: 'Поиск по контексту, тегам или заметкам...',
    zh: '搜索上下文、标签或备注...',
  },
  'No state check-ins found': {
    es: 'No se encontraron registros de estado',
    ru: 'Записи состояний не найдены',
    zh: '未找到状态记录',
  },
  'Try relaxing your filter criteria.': {
    es: 'Prueba a relajar los criterios de filtro.',
    ru: 'Попробуйте ослабить условия фильтра.',
    zh: '请尝试放宽筛选条件。',
  },
  'Record a quick snapshot above to start accumulating longitudinal telemetry.': {
    es: 'Registra una instantánea rápida arriba para empezar a acumular telemetría longitudinal.',
    ru: 'Сделайте быструю отметку выше, чтобы начать накапливать долгосрочную телеметрию.',
    zh: '在上方记录一条快速快照，开始积累长期遥测数据。',
  },
  'Delete this check-in entry?': {
    es: '¿Eliminar este registro de estado?',
    ru: 'Удалить эту запись состояния?',
    zh: '确定要删除这条状态记录吗？',
  },
  'check-in': { es: 'registro', ru: 'запись', zh: '条记录' },
  'check-ins': { es: 'registros', ru: 'записей', zh: '条记录' },
  'State': { es: 'Estado', ru: 'Состояние', zh: '状态' },
  'Delete check-in': { es: 'Eliminar registro', ru: 'Удалить запись', zh: '删除记录' },
  'Energy': { es: 'Energía', ru: 'Энергия', zh: '能量' },
  'Mental Noise': { es: 'Ruido Mental', ru: 'Ментальный шум', zh: '心理噪音' },
  'Needs:': { es: 'Necesidades:', ru: 'Потребности:', zh: '需求：' },
  'Doing: ': { es: 'Haciendo: ', ru: 'Занятие: ', zh: '正在做：' },
  'Context: ': { es: 'Contexto: ', ru: 'Контекст: ', zh: '背景：' },

  // =========================================================================
  // STATE MODULE — StatePatternsView & Pattern Analysis
  // =========================================================================
  'Neutral Longitudinal Analysis': {
    es: 'Análisis longitudinal neutral',
    ru: 'Нейтральный долгосрочный анализ',
    zh: '中性纵向分析',
  },
  'Patterns & Correlations': {
    es: 'Patrones y correlaciones',
    ru: 'Паттерны и корреляции',
    zh: '模式与相关性',
  },
  'Total Telemetry:': { es: 'Telemetría total:', ru: 'Всего телеметрии:', zh: '总遥测量：' },
  'snapshots': { es: 'registros', ru: 'снимков', zh: '条快照' },
  'Statistical Principle: Observe first. Interpret later.': {
    es: 'Principio estadístico: Observa primero. Interpreta después.',
    ru: 'Статистический принцип: сначала наблюдение, потом интерпретация.',
    zh: '统计原则：先观察，后解读。',
  },
  'Observations express recorded mathematical associations, not direct causation. Sample sizes (': {
    es: 'Las observaciones expresan asociaciones matemáticas registradas, no causalidad directa. Los tamaños de muestra (',
    ru: 'Наблюдения отражают зафиксированные статистические связи, а не прямую причинно-следственную связь. Размер выборки (',
    zh: '以下观察仅反映已记录的数据相关性，而非直接因果关系。样本量（',
  },
  ') reflect accumulated data points.': {
    es: ') reflejan los puntos de datos acumulados.',
    ru: ') отражает накопленные точки данных.',
    zh: '）表示已累计的数据点数。',
  },
  'Descriptive Observations': {
    es: 'Observaciones descriptivas',
    ru: 'Описательные наблюдения',
    zh: '描述性观察',
  },
  'Diurnal Pattern': { es: 'Patrón diario', ru: 'Суточный паттерн', zh: '昼夜规律' },
  'Average Energy & Mental Noise by Time of Day': {
    es: 'Promedio de Energía y Ruido Mental por momento del día',
    ru: 'Средние Энергия и Ментальный шум по времени суток',
    zh: '各时段平均能量与心理噪音',
  },
  'Scale: 1 – 10': { es: 'Escala: 1 – 10', ru: 'Шкала: 1 – 10', zh: '范围：1 – 10' },
  'No data recorded': { es: 'Sin datos registrados', ru: 'Нет данных', zh: '暂无记录' },
  'State Distribution': { es: 'Distribución de estados', ru: 'Распределение состояний', zh: '状态分布' },
  'Recorded Frequency of States': {
    es: 'Frecuencia registrada de estados',
    ru: 'Зафиксированная частота состояний',
    zh: '状态记录频率',
  },
  'Proportion of all snapshots': {
    es: 'Proporción del total de registros',
    ru: 'Доля от всех записей',
    zh: '占所有快照的比例',
  },
  '{count} snapshots ({pct}%)': {
    es: '{count} registros ({pct}%)',
    ru: '{count} записей ({pct}%)',
    zh: '{count} 条快照 ({pct}%)',
  },

  // Dynamic Pattern Observations (stateStorage.ts)
  'Initial Telemetry Collection': {
    es: 'Recolección inicial de telemetría',
    ru: 'Начальный сбор телеметрии',
    zh: '初始遥测收集',
  },
  'More check-in data is needed before pattern observations can be generated. The system accumulates longitudinal telemetry across days.': {
    es: 'Se necesitan más registros de estado antes de generar observaciones de patrones. El sistema acumula telemetría longitudinal a lo largo de los días.',
    ru: 'Для выявления паттернов требуется больше записей. Система накапливает долгосрочную телеметрию день за днём.',
    zh: '需要更多状态记录才能生成模式观察。系统会跨天数持续积累纵向遥测数据。',
  },
  'Mental Noise by Time of Day': {
    es: 'Ruido mental por momento del día',
    ru: 'Ментальный шум по времени суток',
    zh: '不同时段的心理噪音',
  },
  'Average mental noise was higher during evening check-ins ({evening}/10) compared to morning check-ins ({morning}/10).': {
    es: 'El ruido mental promedio fue mayor en los registros de la noche ({evening}/10) en comparación con los de la mañana ({morning}/10).',
    ru: 'Средний уровень ментального шума был выше в вечерних записях ({evening}/10) по сравнению с утренними ({morning}/10).',
    zh: '傍晚记录的平均心理噪音（{evening}/10）高于上午记录（{morning}/10）。',
  },
  'Average mental noise was higher during morning check-ins ({morning}/10) compared to evening check-ins ({evening}/10).': {
    es: 'El ruido mental promedio fue mayor en los registros de la mañana ({morning}/10) en comparación con los de la noche ({evening}/10).',
    ru: 'Средний уровень ментального шума был выше в утренних записях ({morning}/10) по сравнению с вечерними ({evening}/10).',
    zh: '上午记录的平均心理噪音（{morning}/10）高于傍晚记录（{evening}/10）。',
  },
  'Evening check-ins': { es: 'Registros de noche', ru: 'Вечерние записи', zh: '傍晚记录' },
  'Morning check-ins': { es: 'Registros de mañana', ru: 'Утренние записи', zh: '上午记录' },
  'Movement Telemetry Association': {
    es: 'Asociación con telemetría de movimiento',
    ru: 'Связь с телеметрией движения',
    zh: '运动遥测相关性',
  },
  'Days containing documented movement were associated with higher average check-in energy ({active} vs {inactive}).': {
    es: 'Los días con movimiento registrado se asociaron con mayor energía promedio ({active} frente a {inactive}).',
    ru: 'Дни с зафиксированной активностью сопровождались более высокой средней энергией ({active} против {inactive}).',
    zh: '记录有运动的日子通常伴随更高的平均能量（{active} 对比 {inactive}）。',
  },
  'Days without documented movement had an average check-in energy of {inactive} compared to {active} on movement days.': {
    es: 'Los días sin movimiento registrado tuvieron una energía promedio de {inactive} frente a {active} en días con movimiento.',
    ru: 'В дни без зафиксированной активности средняя энергия составила {inactive} против {active} в активные дни.',
    zh: '未记录运动的日子平均能量为 {inactive}，而有运动的日子为 {active}。',
  },
  'Movement days': { es: 'Días con movimiento', ru: 'Дни с активностью', zh: '运动日' },
  'Non-movement days': { es: 'Días sin movimiento', ru: 'Дни без активности', zh: '非运动日' },
  'Sleep Duration & Next-Day Energy': {
    es: 'Duración del sueño y energía al día siguiente',
    ru: 'Длительность сна и энергия на следующий день',
    zh: '睡眠时长与次日能量',
  },
  'Average check-in energy following nights with 7.5+ hours of sleep was {high}/10, compared to {low}/10 after nights with under 7.5 hours.': {
    es: 'La energía promedio tras noches con 7.5+ horas de sueño fue de {high}/10, frente a {low}/10 tras noches con menos de 7.5 horas.',
    ru: 'Средняя энергия после сна 7.5+ часов составила {high}/10 против {low}/10 после сна менее 7.5 часов.',
    zh: '睡眠 ≥ 7.5 小时后的平均能量为 {high}/10，而少于 7.5 小时后为 {low}/10。',
  },
  'Nights ≥ 7.5 hrs': { es: 'Noches ≥ 7.5 h', ru: 'Ночи ≥ 7.5 ч', zh: '睡眠 ≥ 7.5 小时' },
  'Nights < 7.5 hrs': { es: 'Noches < 7.5 h', ru: 'Ночи < 7.5 ч', zh: '睡眠 < 7.5 小时' },
  'Afternoon State Frequency': {
    es: 'Frecuencia de estados por la tarde',
    ru: 'Частота состояний днём',
    zh: '下午状态频率',
  },
  '{state} check-ins occurred most frequently between 12:00 PM and 6:00 PM ({count} recorded occurrences).': {
    es: 'Los registros de "{state}" ocurrieron con mayor frecuencia entre las 12:00 y las 18:00 ({count} apariciones registradas).',
    ru: 'Состояние «{state}» чаще всего фиксировалось между 12:00 и 18:00 (записей: {count}).',
    zh: '“{state}”状态在 12:00 至 18:00 之间出现最频繁（共记录 {count} 次）。',
  },
  'Needs Frequency during Elevated Mental Noise': {
    es: 'Frecuencia de necesidades con ruido mental elevado',
    ru: 'Частые потребности при высоком ментальном шуме',
    zh: '高心理噪音时的常见需求',
  },
  'When mental noise was reported at 7/10 or higher (n = {n}), "{need}" was the most frequently indicated need ({count} times).': {
    es: 'Cuando el ruido mental se registró en 7/10 o superior (n = {n}), "{need}" fue la necesidad indicada con más frecuencia ({count} veces).',
    ru: 'Когда ментальный шум составлял 7/10 и выше (n = {n}), потребность «{need}» указывалась чаще всего ({count} раз).',
    zh: '当心理噪音达到 7/10 及以上时（n = {n}），“{need}”是最常被选择的需求（{count} 次）。',
  },

  // =========================================================================
  // STATE MODULE — StateConfigView
  // =========================================================================
  'System Adaptability': { es: 'Adaptabilidad del sistema', ru: 'Адаптивность системы', zh: '系统可定制性' },
  'Configure States & Needs': {
    es: 'Configurar estados y necesidades',
    ru: 'Настройка состояний и потребностей',
    zh: '配置状态与需求',
  },
  '"The journal should adapt to my life. My life should not have to adapt to the journal."': {
    es: '"El diario debe adaptarse a mi vida. Mi vida no debe adaptarse al diario."',
    ru: '«Дневник должен подстраиваться под мою жизнь, а не жизнь под дневник.»',
    zh: '“日记应当适应我的生活，而不是让生活去迁就日记。”',
  },
  'Reset Defaults': { es: 'Restaurar valores', ru: 'Сбросить по умолчанию', zh: '恢复默认' },
  'States ({n})': { es: 'Estados ({n})', ru: 'Состояния ({n})', zh: '状态 ({n})' },
  'Needs ({n})': { es: 'Necesidades ({n})', ru: 'Потребности ({n})', zh: '需求 ({n})' },
  'Add New Primary State': {
    es: 'Añadir nuevo estado principal',
    ru: 'Добавить новое состояние',
    zh: '添加新主要状态',
  },
  'Emoji / Icon': { es: 'Emoji / Ícono', ru: 'Эмодзи / Значок', zh: '表情 / 图标' },
  'State Name': { es: 'Nombre del estado', ru: 'Название состояния', zh: '状态名称' },
  'e.g. Creative, Frustrated, Grounded': {
    es: 'ej. Creativo, Frustrado, Centrado',
    ru: 'напр. Вдохновлённый, Раздражённый, Собранный',
    zh: '例如：有灵感、沮丧、踏实',
  },
  'Short Description (Optional)': {
    es: 'Descripción breve (Opcional)',
    ru: 'Краткое описание (необязательно)',
    zh: '简短描述（可选）',
  },
  'e.g. Flow state, energized insight': {
    es: 'ej. Estado de flujo, claridad con energía',
    ru: 'напр. Состояние потока, прилив идей',
    zh: '例如：心流状态、充满洞察',
  },
  'Add State': { es: 'Añadir estado', ru: 'Добавить состояние', zh: '添加状态' },
  'Description': { es: 'Descripción', ru: 'Описание', zh: '描述' },
  'Archived': { es: 'Archivado', ru: 'В архиве', zh: '已归档' },
  'Add New Need Option': {
    es: 'Añadir nueva opción de necesidad',
    ru: 'Добавить новую потребность',
    zh: '添加新需求选项',
  },
  'Need Description': { es: 'Descripción de la necesidad', ru: 'Описание потребности', zh: '需求描述' },
  'e.g. Go for a walk, Drink water, Power nap': {
    es: 'ej. Salir a caminar, Beber agua, Siesta corta',
    ru: 'напр. Прогуляться, Выпить воды, Короткий сон',
    zh: '例如：出去散步、喝水、小憩',
  },
  'Add Need': { es: 'Añadir necesidad', ru: 'Добавить потребность', zh: '添加需求' },
  'Save': { es: 'Guardar', ru: 'Сохранить', zh: '保存' },
  'Cancel': { es: 'Cancelar', ru: 'Отмена', zh: '取消' },
  'Move up': { es: 'Subir', ru: 'Вверх', zh: '上移' },
  'Move down': { es: 'Bajar', ru: 'Вниз', zh: '下移' },
  'Archive': { es: 'Archivar', ru: 'Архивировать', zh: '归档' },
  'Unarchive': { es: 'Desarchivar', ru: 'Разархивировать', zh: '取消归档' },
  'Delete': { es: 'Eliminar', ru: 'Удалить', zh: '删除' },
  'Are you sure you want to permanently delete this state?': {
    es: '¿Seguro que quieres eliminar permanentemente este estado?',
    ru: 'Вы уверены, что хотите навсегда удалить это состояние?',
    zh: '确定要永久删除此状态吗？',
  },
  'Are you sure you want to permanently delete this need?': {
    es: '¿Seguro que quieres eliminar permanentemente esta necesidad?',
    ru: 'Вы уверены, что хотите навсегда удалить эту потребность?',
    zh: '确定要永久删除此需求吗？',
  },
  'Reset all states and needs to system defaults? Your logged check-ins will remain intact.': {
    es: '¿Restablecer todos los estados y necesidades a los valores predeterminados? Tus registros guardados permanecerán intactos.',
    ru: 'Сбросить все состояния и потребности к значениям по умолчанию? Ваши сохранённые записи останутся нетронутыми.',
    zh: '将所有状态和需求恢复为系统默认值？已记录的快照将保持不变。',
  },

  // =========================================================================
  // DEFAULT STATES & NEEDS (Dynamic lookup for seeded data)
  // =========================================================================
  'Calm': { es: 'En calma', ru: 'Спокойный', zh: '平静' },
  'Grounded, peaceful, steady presence': {
    es: 'Presencia serena, en paz y estable',
    ru: 'Устойчивое, мирное и ровное присутствие',
    zh: '踏实、安宁、平稳的临在感',
  },
  'Good': { es: 'Bien', ru: 'Хорошо', zh: '良好' },
  'Positive, lighthearted, capable': {
    es: 'Positivo, ligero, capaz',
    ru: 'Позитивное, лёгкое, ресурсное состояние',
    zh: '积极、轻松、状态在线',
  },
  'Neutral': { es: 'Neutral', ru: 'Нейтрально', zh: '中性' },
  'Balanced baseline, neither high nor low': {
    es: 'Línea base equilibrada, ni alto ni bajo',
    ru: 'Ровная база, без подъёмов и спадов',
    zh: '平稳基准线，不高不低',
  },
  'Focused': { es: 'Enfocado', ru: 'Сфокусирован', zh: '专注' },
  'Engaged, absorbed in task, clear objective': {
    es: 'Inmerso en la tarea, objetivo claro',
    ru: 'Погружён в задачу, ясная цель',
    zh: '投入任务，目标清晰',
  },
  'Tired': { es: 'Cansado', ru: 'Устал', zh: '疲惫' },
  'Physical fatigue, heavy eyelids, low charge': {
    es: 'Fatiga física, párpados pesados, poca batería',
    ru: 'Физическая усталость, низкий заряд',
    zh: '身体疲乏、眼皮沉重、电量偏低',
  },
  'Low': { es: 'Bajo', ru: 'Подавлен', zh: '低落' },
  'Subdued mood, reduced emotional reserve': {
    es: 'Ánimo apagado, poca reserva emocional',
    ru: 'Сниженный фон, малый эмоциональный ресурс',
    zh: '情绪偏低，心理储备不足',
  },
  'Irritated': { es: 'Irritado', ru: 'Раздражён', zh: '烦躁' },
  'Sensory or relational friction, short fuse': {
    es: 'Fricción sensorial o relacional, poca paciencia',
    ru: 'Сенсорное или межличностное трение',
    zh: '感官或人际摩擦，容易不耐烦',
  },
  'Anxious': { es: 'Ansioso', ru: 'Тревожно', zh: '焦虑' },
  'Anticipatory dread, hypervigilance, tightness': {
    es: 'Inquietud anticipatoria, hipervigilancia, tensión',
    ru: 'Предчувствие тревоги, напряжение, настороженность',
    zh: '预期不安、过度警觉、紧绷感',
  },
  'Overstimulated': { es: 'Sobreestimulado', ru: 'Перегружен', zh: '过度刺激' },
  'Sensory overload, input saturation': {
    es: 'Sobrecarga sensorial, saturación de estímulos',
    ru: 'Сенсорная перегрузка, избыток стимулов',
    zh: '感官过载、信息饱和',
  },
  'Restless': { es: 'Inquieto', ru: 'Беспокойно', zh: '坐立不安' },
  'Agitated, inability to settle, fidgety': {
    es: 'Agitado, dificultad para asentarse',
    ru: 'Суетливость, сложно усидеть на месте',
    zh: '躁动、难以静下心来',
  },
  'Unmotivated': { es: 'Sin motivación', ru: 'Нет мотивации', zh: '缺乏动力' },
  'Lack of momentum, friction initiating tasks': {
    es: 'Falta de impulso, fricción al iniciar tareas',
    ru: 'Нет инерции, трение при старте задач',
    zh: '缺乏推进力，启动任务阻力大',
  },

  // Default Needs
  'Continue what I am doing': { es: 'Seguir con lo que hago', ru: 'Продолжить текущее дело', zh: '继续手头的事' },
  'Rest': { es: 'Descansar', ru: 'Отдохнуть', zh: '休息' },
  'Be alone': { es: 'Estar a solas', ru: 'Побыть одному', zh: '独处' },
  'Move / exercise': { es: 'Moverme / hacer ejercicio', ru: 'Подвигаться / спорт', zh: '活动 / 运动' },
  'Food / water': { es: 'Comida / agua', ru: 'Еда / вода', zh: '进食 / 喝水' },
  'Talk to someone': { es: 'Hablar con alguien', ru: 'Поговорить с кем-то', zh: '找人聊聊' },
  'Mental dump': { es: 'Descarga mental', ru: 'Выгрузить мысли', zh: '清空思绪' },
  'Change environment': { es: 'Cambiar de ambiente', ru: 'Сменить обстановку', zh: '换个环境' },
  'Entertainment': { es: 'Entretenimiento', ru: 'Развлечение', zh: '放松娱乐' },
  "I don't know": { es: 'No lo sé', ru: 'Не знаю', zh: '不知道' },

  // =========================================================================
  // DIARY MODULE — CapturesView
  // =========================================================================
  'Mental Offload': { es: 'Descarga mental', ru: 'Разгрузка ума', zh: '思绪卸载' },
  'Captures Inbox': { es: 'Bandeja de capturas', ru: 'Входящие заметки', zh: '捕获收件箱' },
  '"Capture is not commitment." Thoughts parked without obligation.': {
    es: '"Capturar no es comprometerse." Pensamientos guardados sin obligación.',
    ru: '«Фиксация — не обязательство.» Мысли, сохранённые без давления.',
    zh: '“记录不等于承诺。”无负担地暂存想法。',
  },
  'Capture Idea': { es: 'Capturar idea', ru: 'Записать идею', zh: '捕获想法' },
  'All': { es: 'Todos', ru: 'Все', zh: '全部' },
  'Unclassified': { es: 'Sin clasificar', ru: 'Без категории', zh: '未分类' },
  'Incubation': { es: 'Incubación', ru: 'Инкубация', zh: '孵化中' },
  'Experiment': { es: 'Experimento', ru: 'Эксперимент', zh: '实验' },
  'Project': { es: 'Proyecto', ru: 'Проект', zh: '项目' },
  'Pillar': { es: 'Pilar', ru: 'Опора', zh: '支柱' },
  'Maintenance': { es: 'Mantenimiento', ru: 'Поддержка', zh: '日常维护' },
  'Show Processed': { es: 'Mostrar procesadas', ru: 'Показать обработанные', zh: '显示已处理' },
  'No captures in this view': {
    es: 'No hay capturas en esta vista',
    ru: 'В этом разделе пока нет записей',
    zh: '当前视图暂无捕获内容',
  },
  'Use the "+ Capture" button anytime an idea or friction arises without turning it into a task.': {
    es: 'Usa el botón "+ Capturar" cada vez que surja una idea o fricción sin convertirla en tarea.',
    ru: 'Нажимайте «+ Захват», когда появляется идея или трение, не превращая их в задачу.',
    zh: '当灵感或阻力出现时，随时点击“+ 捕获”暂存，而不必立刻将其变成待办。',
  },
  'Mark active': { es: 'Marcar como activa', ru: 'Вернуть в активные', zh: '标记为活跃' },
  'Mark processed / reviewed': { es: 'Marcar como procesada / revisada', ru: 'Отметить как обработанную', zh: '标记为已处理' },
  'Note:': { es: 'Nota:', ru: 'Заметка:', zh: '备注：' },

  // Category lowercase keys (for dynamic badge translation)
  'unclassified': { es: 'Sin clasificar', ru: 'Без категории', zh: '未分类' },
  'incubation': { es: 'Incubación', ru: 'Инкубация', zh: '孵化' },
  'experiment': { es: 'Experimento', ru: 'Эксперимент', zh: '实验' },
  'project': { es: 'Proyecto', ru: 'Проект', zh: '项目' },
  'pillar': { es: 'Pilar', ru: 'Опора', zh: '支柱' },
  'maintenance': { es: 'Mantenimiento', ru: 'Поддержка', zh: '维护' },

  // Default seeded captures (dynamic)
  'Idea: What if the weekly review highlights non-obvious correlations between sleep and mental noise?': {
    es: 'Idea: ¿Y si la revisión semanal destaca correlaciones poco evidentes entre el sueño y el ruido mental?',
    ru: 'Идея: что если еженедельный обзор будет подсвечивать неочевидные связи между сном и ментальным шумом?',
    zh: '想法：如果每周复盘能突出显示睡眠与心理噪音之间不易察觉的关联呢？',
  },
  'No need to build now. Just observing.': {
    es: 'No hace falta construirlo ahora. Solo observar.',
    ru: 'Сейчас не нужно делать. Просто наблюдаю.',
    zh: '现在不需要开发，先观察记录即可。',
  },
  'Notice: On days I take a walk after lunch, evening mental noise drops significantly.': {
    es: 'Observación: Los días que camino después de almorzar, el ruido mental nocturno baja notablemente.',
    ru: 'Наблюдение: в дни, когда я гуляю после обеда, вечерний ментальный шум заметно снижается.',
    zh: '观察：午饭后散步的日子里，晚间的心理噪音会明显下降。',
  },

  // =========================================================================
  // DIARY MODULE — DashboardView
  // =========================================================================
  '7 Days': { es: '7 días', ru: '7 дней', zh: '7 天' },
  '14 Days': { es: '14 días', ru: '14 дней', zh: '14 天' },
  '30 Days': { es: '30 días', ru: '30 дней', zh: '30 天' },
  '+ Check-in': { es: '+ Registrar', ru: '+ Отметка', zh: '+ 打卡' },
  'Last Saved Resume Point': {
    es: 'Último punto de reanudación guardado',
    ru: 'Последняя точка возобновления',
    zh: '上次保存的续接点',
  },
  'Saved during evening shutdown on {date}': {
    es: 'Guardado durante el cierre nocturno del {date}',
    ru: 'Сохранено при вечернем закрытии {date}',
    zh: '保存于 {date} 晚间收尾时',
  },
  'Resume Today': { es: 'Retomar hoy', ru: 'Продолжить сегодня', zh: '今日续接' },
  'Energy (Stamina)': { es: 'Energía (Vitalidad)', ru: 'Энергия (Выносливость)', zh: '能量（精力）' },
  'HIGH': { es: 'ALTA', ru: 'ВЫСОКАЯ', zh: '高' },
  'STABLE': { es: 'ESTABLE', ru: 'СТАБИЛЬНО', zh: '稳定' },
  'Mental Noise (Chatter)': { es: 'Ruido Mental (Saturación)', ru: 'Ментальный шум', zh: '心理噪音（杂念）' },
  'MODERATE': { es: 'MODERADO', ru: 'УМЕРЕННЫЙ', zh: '中等' },
  'Noise Index: {val} / 10': { es: 'Índice de ruido: {val} / 10', ru: 'Индекс шума: {val} / 10', zh: '噪音指数：{val} / 10' },
  'Sleep Duration': { es: 'Duración del sueño', ru: 'Длительность сна', zh: '睡眠时长' },
  'RESTORATIVE': { es: 'REPARADOR', ru: 'ВОССТАНОВИТЕЛЬНЫЙ', zh: '恢复良好' },
  'L.': { es: 'Mín.', ru: 'Мин.', zh: '低' },
  'H.': { es: 'Máx.', ru: 'Макс.', zh: '高' },
  'Bedtime: ~23:15': { es: 'Acostarse: ~23:15', ru: 'Отбой: ~23:15', zh: '就寝：约 23:15' },
  'Waketime: ~07:05': { es: 'Despertar: ~07:05', ru: 'Подъём: ~07:05', zh: '起床：约 07:05' },
  'System Orientation': { es: 'Orientación del sistema', ru: 'Ориентация системы', zh: '系统定向' },
  'FOCUS VECTOR': { es: 'VECTOR DE FOCO', ru: 'ВЕКТОР ФОКУСА', zh: '专注向量' },
  'Trajectory: Steady deep sprint': {
    es: 'Trayectoria: Foco profundo constante',
    ru: 'Траектория: ровный глубокий ритм',
    zh: '轨迹：稳定深度冲刺',
  },
  'Friction: Low': { es: 'Fricción: Baja', ru: 'Трение: низкое', zh: '阻力：低' },
  'Physical Vitality & Movement': {
    es: 'Vitalidad física y movimiento',
    ru: 'Физическая активность и тонус',
    zh: '身体活力与运动',
  },
  '{n} Sessions Recorded': { es: '{n} sesiones registradas', ru: 'Записано сессий: {n}', zh: '已记录 {n} 次运动' },
  'Last {n} Days': { es: 'Últimos {n} días', ru: 'Последние {n} дн.', zh: '近 {n} 天' },
  'Movement is telemetry for vitality, not a productivity score.': {
    es: 'El movimiento es telemetría de vitalidad, no una puntuación de productividad.',
    ru: 'Движение — это телеметрия жизненного тонуса, а не оценка продуктивности.',
    zh: '运动是生命活力的遥测信号，而非效率评分。',
  },
  'Active Hypotheses': { es: 'Hipótesis activas', ru: 'Активные гипотезы', zh: '进行中的假设' },
  '{n} Testing': { es: '{n} en prueba', ru: 'На тесте: {n}', zh: '{n} 项测试中' },
  'No active experiments currently running.': {
    es: 'No hay experimentos activos en curso.',
    ru: 'Сейчас нет активных экспериментов.',
    zh: '当前没有正在进行的实验。',
  },
  'Review: {date}': { es: 'Revisión: {date}', ru: 'Обзор: {date}', zh: '复盘：{date}' },
  'Active Projects': { es: 'Proyectos activos', ru: 'Активные проекты', zh: '活跃项目' },
  '{n} Active': { es: '{n} activos', ru: 'Активных: {n}', zh: '{n} 项活跃' },
  'No active projects.': { es: 'No hay proyectos activos.', ru: 'Нет активных проектов.', zh: '暂无活跃项目。' },
  'Continuous Loop': { es: 'Bucle continuo', ru: 'Непрерывный цикл', zh: '持续闭环' },
  'Weekly Observation & System Tuning': {
    es: 'Observación semanal y ajuste del sistema',
    ru: 'Еженедельное наблюдение и настройка системы',
    zh: '每周观察与系统调优',
  },
  'Review your conditions and pick the ONE important change for the next iteration.': {
    es: 'Revisa tus condiciones y elige EL único cambio importante para la próxima iteración.',
    ru: 'Оцените условия недели и выберите ОДНО важное изменение на следующий цикл.',
    zh: '回顾你的状态条件，并为下一周期选定唯一一个重要调整。',
  },
  'Start Review': { es: 'Iniciar revisión', ru: 'Начать обзор', zh: '开始复盘' },

  // =========================================================================
  // DIARY MODULE — HistoryView
  // =========================================================================
  'Chronicles': { es: 'Crónicas', ru: 'Хроника', zh: '编年记录' },
  'Journal Timeline': { es: 'Línea de tiempo del diario', ru: 'Хронология дневника', zh: '日记时间线' },
  'Historical telemetry and reflections preserving original context.': {
    es: 'Telemetría histórica y reflexiones conservando su contexto original.',
    ru: 'История телеметрии и заметок с сохранением исходного контекста.',
    zh: '保留原始上下文的历史遥测与反思记录。',
  },
  'Search reflections...': { es: 'Buscar reflexiones...', ru: 'Поиск по записям...', zh: '搜索反思记录...' },
  'No entries found matching criteria.': {
    es: 'No se encontraron entradas con esos criterios.',
    ru: 'Записи по заданным условиям не найдены.',
    zh: '未找到符合条件的记录。',
  },
  'Telemetry recorded': { es: 'Telemetría registrada', ru: 'Телеметрия записана', zh: '已记录遥测' },
  '{mode} mode': { es: 'modo {mode}', ru: 'режим: {mode}', zh: '{mode}模式' },
  '{type} Check-in': { es: 'Registro de {type}', ru: '{type} отметка', zh: '{type}打卡' },
  'quick': { es: 'rápido', ru: 'быстрый', zh: '快速' },
  'normal': { es: 'normal', ru: 'обычный', zh: '标准' },
  'deep': { es: 'profundo', ru: 'глубокий', zh: '深度' },
  'morning': { es: 'mañana', ru: 'утро', zh: '早间' },
  'evening': { es: 'noche', ru: 'вечер', zh: '晚间' },
  'both': { es: 'ambos', ru: 'утро и вечер', zh: '早晚皆问' },
  'manual': { es: 'manual', ru: 'вручную', zh: '仅手动' },
  'Relationship reflection included': {
    es: 'Incluye reflexión relacional',
    ru: 'Включена рефлексия отношений',
    zh: '包含关系反思',
  },
  'Shutdown Resume Point': {
    es: 'Punto de reanudación de cierre',
    ru: 'Точка возобновления',
    zh: '晚间收尾续接点',
  },
  'Recorded Telemetry': { es: 'Telemetría registrada', ru: 'Записанная телеметрия', zh: '已记录的遥测' },
  'Yes': { es: 'Sí', ru: 'Да', zh: '是' },
  'No': { es: 'No', ru: 'Нет', zh: '否' },
  'How are you today?': { es: '¿Cómo estás hoy?', ru: 'Как вы сегодня?', zh: '今天感觉怎么样？' },
  'What mattered today?': { es: '¿Qué importó hoy?', ru: 'Что было важно сегодня?', zh: '今天什么最重要？' },
  'What moved forward?': { es: '¿Qué avanzó hoy?', ru: 'Что сдвинулось с места?', zh: '今天推进了什么？' },
  'Needs attention tomorrow:': { es: 'Requiere atención mañana:', ru: 'Требует внимания завтра:', zh: '明天需要关注：' },
  'Important Note:': { es: 'Nota importante:', ru: 'Важная заметка:', zh: '重要备注：' },
  'Tomorrow:': { es: 'Mañana:', ru: 'Завтра:', zh: '明天：' },
  '🧠 Mental Dump:': { es: '🧠 Descarga mental:', ru: '🧠 Выгрузка мыслей:', zh: '🧠 思维倾倒：' },
  '⚡ Friction:': { es: '⚡ Fricción:', ru: '⚡ Трение:', zh: '⚡ 阻力：' },
  '🔍 Pattern:': { es: '🔍 Patrón:', ru: '🔍 Паттерн:', zh: '🔍 模式：' },
  '🛠️ Invisible Maintenance:': { es: '🛠️ Mantenimiento invisible:', ru: '🛠️ Невидимая поддержка:', zh: '🛠️ 隐形维护：' },
  '💡 Incubation Idea:': { es: '💡 Idea en incubación:', ru: '💡 Идея в инкубации:', zh: '💡 孵化想法：' },
  'Relationship Reflection': { es: 'Reflexión relacional', ru: 'Рефлексия отношений', zh: '关系反思' },
  'Connection': { es: 'Conexión', ru: 'Связь', zh: '联结' },
  'Autonomy': { es: 'Autonomía', ru: 'Автономия', zh: '自主性' },
  'Respect': { es: 'Respeto', ru: 'Уважение', zh: '尊重' },
  'Brought closer:': { es: 'Acercó:', ru: 'Сблизило:', zh: '拉近距离：' },
  'Created distance:': { es: 'Creó distancia:', ru: 'Создало дистанцию:', zh: '产生距离：' },
  'Evening Resume Point Saved:': {
    es: 'Punto de reanudación nocturno guardado:',
    ru: 'Сохранённая вечерняя точка возобновления:',
    zh: '已保存的晚间续接点：',
  },

  // =========================================================================
  // DIARY MODULE — JournalEntryView
  // =========================================================================
  'Life Telemetry & Journal': { es: 'Telemetría vital y diario', ru: 'Телеметрия жизни и дневник', zh: '生活遥测与日记' },
  'Morning Check-In 🌅': { es: 'Registro matutino 🌅', ru: 'Утренняя отметка 🌅', zh: '早间打卡 🌅' },
  'Evening Journal 🌙': { es: 'Diario nocturno 🌙', ru: 'Вечерний дневник 🌙', zh: '晚间日记 🌙' },
  'How much do you want to write tonight?': {
    es: '¿Cuánto quieres escribir esta noche?',
    ru: 'Сколько вы хотите написать сегодня вечером?',
    zh: '今晚你想写多少？',
  },
  '⚡ Quick': { es: '⚡ Rápido', ru: '⚡ Быстро', zh: '⚡ 快速' },
  '30-60s • Key metrics & one quick note': {
    es: '30-60s • Métricas clave y una nota breve',
    ru: '30–60 с • Ключевые метрики и короткая заметка',
    zh: '30-60 秒 • 核心指标与一条简短笔记',
  },
  '📝 Normal': { es: '📝 Normal', ru: '📝 Обычно', zh: '📝 标准' },
  'Balanced • Core 4 daily reflections': {
    es: 'Equilibrado • 4 reflexiones diarias clave',
    ru: 'Баланс • 4 главных вопроса дня',
    zh: '均衡 • 4 个核心每日反思',
  },
  '🧠 Deep': { es: '🧠 Profundo', ru: '🧠 Глубоко', zh: '🧠 深度' },
  'Full space • Mental dump & patterns': {
    es: 'Espacio completo • Descarga mental y patrones',
    ru: 'Полный формат • Выгрузка мыслей и паттерны',
    zh: '完整空间 • 思维倾倒与模式观察',
  },
  'Morning Telemetry': { es: 'Telemetría matutina', ru: 'Утренняя телеметрия', zh: '早间遥测' },
  'Current State Metrics': { es: 'Métricas de estado actual', ru: 'Текущие показатели', zh: '当前状态指标' },
  '{n} Active Metrics': { es: '{n} métricas activas', ru: 'Активных метрик: {n}', zh: '{n} 项启用指标' },
  'Anything important today?': { es: '¿Algo importante hoy?', ru: 'Было ли сегодня что-то важное?', zh: '今天有什么重要事项？' },
  'Optional brief note...': { es: 'Nota breve opcional...', ru: 'Короткая заметка (необязательно)...', zh: '可选简短备注...' },
  'One focus for tomorrow...': { es: 'Un enfoque para mañana...', ru: 'Один фокус на завтра...', zh: '明天的一个重点...' },
  'Remember:': { es: 'Recuerda:', ru: 'Помните:', zh: '记住：' },
  'Quick entries are completely valid entries.': {
    es: 'Las entradas rápidas son completamente válidas.',
    ru: 'Быстрые записи полностью полноценны.',
    zh: '快速记录同样完整有效。',
  },
  'Morning Intention or Note (Optional)': {
    es: 'Intención o nota matutina (Opcional)',
    ru: 'Утреннее намерение или заметка (необязательно)',
    zh: '早间意图或备注（可选）',
  },
  'How did you wake up? What is the main priority today?': {
    es: '¿Cómo despertaste? ¿Cuál es la prioridad principal hoy?',
    ru: 'Как вы проснулись? Каков главный приоритет на сегодня?',
    zh: '醒来时感觉如何？今天的首要事项是什么？',
  },
  "Today's states": { es: 'Estados de hoy', ru: 'Состояния за сегодня', zh: '今日状态' },
  'Snapshots recorded throughout the day': {
    es: 'Instantáneas registradas durante el día',
    ru: 'Снимки, записанные в течение дня',
    zh: '全天记录的状态快照',
  },
  '{n} snapshots': { es: '{n} registros', ru: '{n} снимков', zh: '{n} 条快照' },
  'Do you want to reflect on any of these?': {
    es: '¿Quieres reflexionar sobre alguno de estos?',
    ru: 'Хотите поразмышлять над каким-либо из них?',
    zh: '想对其中某些状态做进一步反思吗？',
  },
  'Select': { es: 'Seleccionar', ru: 'Выбрать', zh: '选择' },
  'Reflecting on {n} selected snapshot(s)': {
    es: 'Reflexionando sobre {n} registro(s) seleccionado(s)',
    ru: 'Рефлексия по выбранным снимкам ({n})',
    zh: '正在反思已选的 {n} 条快照',
  },
  'Select snapshot(s) above or write reflection below:': {
    es: 'Selecciona registro(s) arriba o escribe tu reflexión abajo:',
    ru: 'Выберите снимки выше или напишите рефлексию ниже:',
    zh: '在上方选择快照，或在下方直接写下反思：',
  },
  'No rewriting required — data remains linked': {
    es: 'Sin reescribir — los datos permanecen vinculados',
    ru: 'Переписывать не нужно — данные связаны автоматически',
    zh: '无需重写——数据保持自动关联',
  },
  'Reflect on shifts throughout the day, triggers, or transitions...': {
    es: 'Reflexiona sobre los cambios del día, detonantes o transiciones...',
    ru: 'Поразмышляйте о смене состояний, триггерах или переходах за день...',
    zh: '反思一天中的状态起伏、触发因素或过渡节点...',
  },
  'Daily Reflections': { es: 'Reflexiones diarias', ru: 'Ежедневная рефлексия', zh: '每日反思' },
  'State of mind, energy, general feeling...': {
    es: 'Estado mental, energía, sensación general...',
    ru: 'Состояние ума, энергия, общее ощущение...',
    zh: '心态、能量与整体感受...',
  },
  'A conversation, an insight, a quiet moment...': {
    es: 'Una conversación, una idea, un momento tranquilo...',
    ru: 'Разговор, инсайт, спокойный момент...',
    zh: '一次对话、一个洞察、一段安静时光...',
  },
  'Progress, however small...': { es: 'Avance, por pequeño que sea...', ru: 'Прогресс, даже небольшой...', zh: '任何进展，无论多小...' },
  'What needs attention tomorrow?': { es: '¿Qué necesita atención mañana?', ru: 'Что потребует внимания завтра?', zh: '明天什么需要关注？' },
  'Clear priority...': { es: 'Prioridad clara...', ru: 'Чёткий приоритет...', zh: '清晰的优先事项...' },
  'Do you want to add another section?': {
    es: '¿Quieres añadir otra sección?',
    ru: 'Хотите добавить ещё один раздел?',
    zh: '要添加其他模块吗？',
  },
  '🤝 Relationship': { es: '🤝 Relación', ru: '🤝 Отношения', zh: '🤝 关系' },
  '🧠 Mental Dump': { es: '🧠 Descarga mental', ru: '🧠 Выгрузка мыслей', zh: '🧠 思维倾倒' },
  '⚡ Friction': { es: '⚡ Fricción', ru: '⚡ Трение', zh: '⚡ 阻力' },
  '🔍 Pattern': { es: '🔍 Patrón', ru: '🔍 Паттерн', zh: '🔍 模式' },
  '🌙 Shutdown': { es: '🌙 Cierre', ru: '🌙 Закрытие дня', zh: '🌙 晚间收尾' },
  '🧠 Mental Dump: What is occupying your mind?': {
    es: '🧠 Descarga mental: ¿Qué ocupa tu mente?',
    ru: '🧠 Выгрузка мыслей: что занимает ваши мысли?',
    zh: '🧠 思维倾倒：此刻是什么占据着你的大脑？',
  },
  'Unfiltered thoughts...': { es: 'Pensamientos sin filtro...', ru: 'Мысли без фильтра...', zh: '不加修饰的想法...' },
  '⚡ Friction: What created resistance or drain today?': {
    es: '⚡ Fricción: ¿Qué generó resistencia o desgaste hoy?',
    ru: '⚡ Трение: что вызвало сопротивление или истощение сегодня?',
    zh: '⚡ 阻力：今天是什么造成了阻力或消耗？',
  },
  'Where did friction occur?': { es: '¿Dónde apareció la fricción?', ru: 'Где возникло трение?', zh: '阻力出现在哪里？' },
  '🔍 Pattern: Did you notice something about how you operate?': {
    es: '🔍 Patrón: ¿Notaste algo sobre cómo funcionas?',
    ru: '🔍 Паттерн: заметили ли вы что-то о том, как вы действуете?',
    zh: '🔍 模式：你注意到了自己运作方式的某种规律吗？',
  },
  'e.g. Tendency to delay starting after lunch...': {
    es: 'ej. Tendencia a postergar el inicio tras almorzar...',
    ru: 'напр. Склонность откладывать старт после обеда...',
    zh: '例如：午饭后容易拖延启动...',
  },
  'Deep Observations & Cognitive Space': {
    es: 'Observaciones profundas y espacio cognitivo',
    ru: 'Глубокие наблюдения и когнитивное пространство',
    zh: '深度观察与认知空间',
  },
  'Mental Dump: What is occupying your mind?': {
    es: 'Descarga mental: ¿Qué está ocupando tu mente?',
    ru: 'Выгрузка мыслей: что занимает ваш ум?',
    zh: '思维倾倒：什么正在占据你的思绪？',
  },
  'Everything that has been looping in the background...': {
    es: 'Todo lo que ha estado dando vueltas en segundo plano...',
    ru: 'Всё, что крутилось на фоне в голове...',
    zh: '所有一直在后台盘旋的念头...',
  },
  'Friction: What created friction today?': {
    es: 'Fricción: ¿Qué generó fricción hoy?',
    ru: 'Трение: что создавало трение сегодня?',
    zh: '阻力：今天是什么制造了阻力？',
  },
  'Where was there resistance, hesitation, or unnecessary effort?': {
    es: '¿Dónde hubo resistencia, duda o esfuerzo innecesario?',
    ru: 'Где было сопротивление, сомнения или лишние усилия?',
    zh: '哪里出现了抗拒、犹豫或不必要的消耗？',
  },
  'Pattern: Did you notice something about how you operate?': {
    es: 'Patrón: ¿Notaste algo sobre cómo operas?',
    ru: 'Паттерн: заметили ли вы особенность своей работы?',
    zh: '模式：你发现了自己运作方式的什么规律吗？',
  },
  'Recurring habits, reactions, or cognitive rhythms...': {
    es: 'Hábitos recurrentes, reacciones o ritmos cognitivos...',
    ru: 'Повторяющиеся привычки, реакции или ритмы...',
    zh: '反复出现的习惯、反应或认知节律...',
  },
  'Invisible Maintenance: What kept your life functioning even if it did not feel like progress?': {
    es: 'Mantenimiento invisible: ¿Qué sostuvo tu vida funcionando aunque no pareciera progreso?',
    ru: 'Невидимая поддержка: что поддерживало порядок в жизни, даже если не казалось прогрессом?',
    zh: '隐形维护：哪些事情维持了你的生活运转，即使它看起来不像“进展”？',
  },
  'Dishes, groceries, errands, maintenance that preserves stability...': {
    es: 'Platos, compras, recados, mantenimiento que preserva la estabilidad...',
    ru: 'Посуда, покупки, дела и рутина, сохраняющие стабильность...',
    zh: '洗碗、采购、杂务等维持稳定的日常维护...',
  },
  'Incubation: Did an idea appear that does NOT need to become a project?': {
    es: 'Incubación: ¿Apareció una idea que NO necesita convertirse en proyecto?',
    ru: 'Инкубация: появилась ли идея, которой НЕ нужно становиться проектом?',
    zh: '孵化：是否出现了一个不需要立刻变成项目的想法？',
  },
  'Capture it here without commitment...': {
    es: 'Guárdala aquí sin compromiso...',
    ru: 'Зафиксируйте здесь без обязательств...',
    zh: '无负担地暂存在这里...',
  },
  'What actually moved forward today?': {
    es: '¿Qué avanzó realmente hoy?',
    ru: 'Что действительно продвинулось сегодня?',
    zh: '今天实际推进了什么？',
  },
  'Progress or learning...': { es: 'Avance o aprendizaje...', ru: 'Прогресс или инсайт...', zh: '进展或收获...' },
  'Active Experiments': { es: 'Experimentos activos', ru: 'Активные эксперименты', zh: '活跃实验' },
  'Testing': { es: 'En prueba', ru: 'Тестирование', zh: '测试中' },
  'Hypothesis:': { es: 'Hipótesis:', ru: 'Гипотеза:', zh: '假设：' },
  'What did you learn today about this hypothesis?': {
    es: '¿Qué aprendiste hoy sobre esta hipótesis?',
    ru: 'Что вы узнали сегодня по этой гипотезе?',
    zh: '今天关于这个假设你学到了什么？',
  },
  'Remove section': { es: 'Ocultar sección', ru: 'Убрать раздел', zh: '移除此模块' },
  '"Facts before interpretations. Relationship metrics are telemetry for presence, not a score of your partner."': {
    es: '"Hechos antes que interpretaciones. Las métricas relacionales son telemetría de presencia, no una calificación de tu pareja."',
    ru: '«Сначала факты, потом интерпретации. Метрики отношений — это телеметрия присутствия, а не оценка партнёра.»',
    zh: '“先看事实，再做解读。关系指标是临在感的遥测，而非对伴侣的打分。”',
  },
  'What brought you closer? (Optional)': {
    es: '¿Qué los acercó? (Opcional)',
    ru: 'Что вас сблизило? (необязательно)',
    zh: '是什么拉近了彼此的距离？（可选）',
  },
  'A shared moment, vulnerability...': {
    es: 'Un momento compartido, vulnerabilidad...',
    ru: 'Общий момент, открытость...',
    zh: '共度的时光、坦诚的瞬间...',
  },
  'What created distance? (Optional)': {
    es: '¿Qué creó distancia? (Opcional)',
    ru: 'Что создало дистанцию? (необязательно)',
    zh: '是什么拉远了距离？（可选）',
  },
  'Misunderstanding, fatigue...': {
    es: 'Malentendido, cansancio...',
    ru: 'Недопонимание, усталость...',
    zh: '误解、疲惫...',
  },
  'What did YOU do that helped or worsened the dynamic?': {
    es: '¿Qué hiciste TÚ que ayudó o empeoró la dinámica?',
    ru: 'Что сделали ВЫ, что улучшило или ухудшило динамику?',
    zh: '你做了什么让这段互动变好或变差？',
  },
  'Self-awareness check...': { es: 'Revisión de autoconciencia...', ru: 'Проверка самоосознанности...', zh: '自我觉察...' },
  'Mental Shutdown & Loop Closure': {
    es: 'Cierre mental y clausura de bucles',
    ru: 'Ментальное закрытие и завершение циклов',
    zh: '晚间心理关机与思维闭环',
  },
  'Help your brain stop processing work loops overnight.': {
    es: 'Ayuda a tu cerebro a dejar de procesar pendientes durante la noche.',
    ru: 'Помогите мозгу перестать прокручивать рабочие циклы ночью.',
    zh: '帮助大脑在夜间停止反复处理未完成的工作循环。',
  },
  'Is your brain still trying to solve something right now?': {
    es: '¿Tu cerebro sigue intentando resolver algo ahora mismo?',
    ru: 'Пытается ли ваш мозг решить что-то прямо сейчас?',
    zh: '你的大脑现在还在试图解决某件事吗？',
  },
  'No, ready to rest': { es: 'No, listo para descansar', ru: 'Нет, можно отдыхать', zh: '没有，准备休息' },
  "Yes, it's still running": { es: 'Sí, sigue activo', ru: 'Да, всё ещё крутится', zh: '是的，仍在运转' },
  'What is it?': { es: '¿Qué es?', ru: 'Что именно?', zh: '是什么事？' },
  'e.g. Fixing the auth flow, reply to email...': {
    es: 'ej. Arreglar el flujo de acceso, responder correo...',
    ru: 'напр. Починить авторизацию, ответить на письмо...',
    zh: '例如：修复登录流程、回复邮件...',
  },
  'Can it wait until tomorrow? (Yes)': {
    es: '¿Puede esperar hasta mañana? (Sí)',
    ru: 'Может ли это подождать до завтра? (Да)',
    zh: '这件事可以等到明天再处理吗？（可以）',
  },
  'Define a Resume Point (Where will you pick this back up tomorrow?):': {
    es: 'Define un punto de reanudación (¿Dónde lo retomarás mañana?):',
    ru: 'Задайте точку возобновления (с чего вы начнёте завтра?):',
    zh: '设定一个续接点（明天从哪里继续？）：',
  },
  'e.g. Open Notes/src/App.tsx line 45 and add dark mode...': {
    es: 'ej. Abrir App.tsx línea 45 y ajustar el modo oscuro...',
    ru: 'напр. Открыть App.tsx на строке 45 и доделать тёмную тему...',
    zh: '例如：打开 App.tsx 第 45 行并完善深色模式...',
  },
  'State saved. You can let it rest until tomorrow.': {
    es: 'Estado guardado. Puedes dejarlo descansar hasta mañana.',
    ru: 'Состояние сохранено. Можно отпустить это до завтра.',
    zh: '状态已保存，可以安心放到明天。',
  },
  'Observing life • No streaks, no guilt': {
    es: 'Observando la vida • Sin rachas, sin culpa',
    ru: 'Наблюдая за жизнью • Без серий и чувства вины',
    zh: '观察生活 • 无打卡焦虑，无愧疚感',
  },
  'Entry Saved!': { es: '¡Entrada guardada!', ru: 'Запись сохранена!', zh: '记录已保存！' },
  'Save Morning Check-in': { es: 'Guardar registro matutino', ru: 'Сохранить утреннюю отметку', zh: '保存早间打卡' },
  'Close & Save Journal': { es: 'Cerrar y guardar diario', ru: 'Закрыть и сохранить дневник', zh: '结束并保存日记' },

  // =========================================================================
  // DIARY MODULE — MetricInput
  // =========================================================================
  '1 (Low)': { es: '1 (Bajo)', ru: '1 (Низкий)', zh: '1（低）' },
  '10 (Optimal)': { es: '10 (Óptimo)', ru: '10 (Оптимум)', zh: '10（最佳）' },
  'hrs / mins': { es: 'h / min', ru: 'ч / мин', zh: '小时 / 分钟' },
  'hrs': { es: 'h', ru: 'ч', zh: '小时' },
  'mins': { es: 'min', ru: 'мин', zh: '分钟' },
  'Brief observation...': { es: 'Breve observación...', ru: 'Краткое наблюдение...', zh: '简短观察...' },

  // =========================================================================
  // DIARY MODULE — MySystemView
  // =========================================================================
  'Configuration Layer': { es: 'Capa de configuración', ru: 'Слой конфигурации', zh: '系统配置层' },
  'My System': { es: 'Mi sistema', ru: 'Моя система', zh: '我的系统' },
  'Change goals, projects, experiments, and metrics without writing code.': {
    es: 'Ajusta objetivos, proyectos, experimentos y métricas sin escribir código.',
    ru: 'Меняйте цели, проекты, эксперименты и метрики без единой строчки кода.',
    zh: '无需编写代码，随时调整目标、项目、实验与指标。',
  },
  'Life Areas ({n})': { es: 'Áreas de vida ({n})', ru: 'Сферы жизни ({n})', zh: '生活领域 ({n})' },
  'Trackable Metrics ({n})': { es: 'Métricas rastreables ({n})', ru: 'Отслеживаемые метрики ({n})', zh: '可追踪指标 ({n})' },
  'All Areas': { es: 'Todas las áreas', ru: 'Все сферы', zh: '全部领域' },
  '🏛️ Pillars': { es: '🏛️ Pilares', ru: '🏛️ Опоры', zh: '🏛️ 支柱' },
  '🚀 Projects': { es: '🚀 Proyectos', ru: '🚀 Проекты', zh: '🚀 项目' },
  '🧪 Experiments': { es: '🧪 Experimentos', ru: '🧪 Эксперименты', zh: '🧪 实验' },
  '💡 Incubation': { es: '💡 Incubación', ru: '💡 Инкубация', zh: '💡 孵化' },
  '🛠️ Maintenance': { es: '🛠️ Mantenimiento', ru: '🛠️ Поддержка', zh: '🛠️ 维护' },
  'Add Life Area': { es: 'Añadir área de vida', ru: 'Добавить сферу', zh: '添加生活领域' },
  'Review Date:': { es: 'Fecha de revisión:', ru: 'Дата обзора:', zh: '复盘日期：' },
  '🧪 Testing': { es: '🧪 En prueba', ru: '🧪 Тестирование', zh: '🧪 测试中' },
  '✅ Validated': { es: '✅ Validado', ru: '✅ Подтверждено', zh: '✅ 已验证' },
  '❌ Rejected': { es: '❌ Descartado', ru: '❌ Отклонено', zh: '❌ 已否决' },
  '⏳ Extended': { es: '⏳ Extendido', ru: '⏳ Продлено', zh: '⏳ 已延长' },
  '🚀 Moved to Project': { es: '🚀 Pasado a proyecto', ru: '🚀 Переведён в проект', zh: '🚀 转为项目' },
  '💡 Moved to Incubation': { es: '💡 Pasado a incubación', ru: '💡 Переведён в инкубацию', zh: '💡 转入孵化' },
  'Prompt:': { es: 'Pregunta:', ru: 'Вопрос:', zh: '每日提示：' },
  'Custom Trackables': { es: 'Métricas personalizadas', ru: 'Настраиваемые метрики', zh: '自定义追踪指标' },
  'Telemetry generated dynamically during check-ins without code edits.': {
    es: 'Telemetría generada dinámicamente en cada registro sin editar código.',
    ru: 'Телеметрия формируется динамически при отметках без правок кода.',
    zh: '在打卡时动态生成的遥测项，无需修改代码。',
  },
  'Add Metric': { es: 'Añadir métrica', ru: 'Добавить метрику', zh: '添加指标' },
  'Active': { es: 'Activa', ru: 'Активна', zh: '启用' },
  'Paused': { es: 'Pausada', ru: 'Пауза', zh: '已暂停' },
  'Edit Life Area': { es: 'Editar área de vida', ru: 'Редактировать сферу', zh: '编辑生活领域' },
  'New Life Area': { es: 'Nueva área de vida', ru: 'Новая сфера жизни', zh: '新建生活领域' },
  'Emoji': { es: 'Emoji', ru: 'Эмодзи', zh: '表情' },
  'Name': { es: 'Nombre', ru: 'Название', zh: '名称' },
  'e.g. Finish Front-End Course...': {
    es: 'ej. Completar curso de Front-End...',
    ru: 'напр. Завершить курс по фронтенду...',
    zh: '例如：完成前端课程...',
  },
  'Category': { es: 'Categoría', ru: 'Категория', zh: '分类' },
  '🏛️ Pillar (Permanent Foundation)': {
    es: '🏛️ Pilar (Base permanente)',
    ru: '🏛️ Опора (постоянная база)',
    zh: '🏛️ 支柱（长期基础）',
  },
  '🚀 Project (Temporary Goal)': {
    es: '🚀 Proyecto (Objetivo temporal)',
    ru: '🚀 Проект (временная цель)',
    zh: '🚀 项目（阶段性目标）',
  },
  '🧪 Experiment (Hypothesis to test)': {
    es: '🧪 Experimento (Hipótesis a probar)',
    ru: '🧪 Эксперимент (гипотеза на проверку)',
    zh: '🧪 实验（待验证假设）',
  },
  '💡 Incubation (Idea without commitment)': {
    es: '💡 Incubación (Idea sin compromiso)',
    ru: '💡 Инкубация (идея без обязательств)',
    zh: '💡 孵化（无承诺的想法）',
  },
  '🛠️ Maintenance (Routine hygiene)': {
    es: '🛠️ Mantenimiento (Rutina e higiene)',
    ru: '🛠️ Поддержка (рутина и порядок)',
    zh: '🛠️ 维护（日常秩序）',
  },
  'Hypothesis (What are you testing?)': {
    es: 'Hipótesis (¿Qué estás probando?)',
    ru: 'Гипотеза (что вы проверяете?)',
    zh: '假设（你在测试什么？）',
  },
  'e.g. 10-minute walk after lunch lowers afternoon brain fog...': {
    es: 'ej. Caminar 10 min tras almorzar reduce la niebla mental vespertina...',
    ru: 'напр. 10-минутная прогулка после обеда снижает туман в голове...',
    zh: '例如：午饭后散步 10 分钟可减轻下午脑雾...',
  },
  'Review Date (Prompt for Experiment Review)': {
    es: 'Fecha de revisión (Recordatorio del experimento)',
    ru: 'Дата обзора (напоминание о проверке)',
    zh: '复盘日期（实验评估提醒）',
  },
  'Custom Daily Prompt (Optional)': {
    es: 'Pregunta diaria personalizada (Opcional)',
    ru: 'Свой ежедневный вопрос (необязательно)',
    zh: '自定义每日提示（可选）',
  },
  'e.g. What did you actually learn today?': {
    es: 'ej. ¿Qué aprendiste realmente hoy?',
    ru: 'напр. Что вы на самом деле узнали сегодня?',
    zh: '例如：今天你真正学到了什么？',
  },
  'Purpose, boundaries, context...': {
    es: 'Propósito, límites, contexto...',
    ru: 'Цель, границы, контекст...',
    zh: '目的、边界、背景...',
  },
  'Save Area': { es: 'Guardar área', ru: 'Сохранить сферу', zh: '保存领域' },
  'Edit Metric': { es: 'Editar métrica', ru: 'Редактировать метрику', zh: '编辑指标' },
  'New Metric': { es: 'Nueva métrica', ru: 'Новая метрика', zh: '新建指标' },
  'Metric Name': { es: 'Nombre de la métrica', ru: 'Название метрики', zh: '指标名称' },
  'e.g. Mental Noise, Exercise, Sleep...': {
    es: 'ej. Ruido mental, Ejercicio, Sueño...',
    ru: 'напр. Ментальный шум, Спорт, Сон...',
    zh: '例如：心理噪音、运动、睡眠...',
  },
  'Tracking Method': { es: 'Método de medición', ru: 'Способ измерения', zh: '追踪方式' },
  'Scale 1 - 10': { es: 'Escala 1 - 10', ru: 'Шкала 1 – 10', zh: '1 - 10 分制' },
  'Boolean (Yes / No)': { es: 'Booleano (Sí / No)', ru: 'Да / Нет', zh: '布尔值（是 / 否）' },
  'Duration (Time)': { es: 'Duración (Tiempo)', ru: 'Длительность (время)', zh: '时长（时间）' },
  'Number': { es: 'Número', ru: 'Число', zh: '数值' },
  'Counter (+ / -)': { es: 'Contador (+ / -)', ru: 'Счётчик (+ / -)', zh: '计数器 (+ / -)' },
  'Text Note': { es: 'Nota de texto', ru: 'Текстовая заметка', zh: '文本备注' },
  'scale_1_10': { es: 'escala 1-10', ru: 'шкала 1–10', zh: '1-10 分' },
  'boolean': { es: 'sí / no', ru: 'да / нет', zh: '是/否' },
  'duration': { es: 'duración', ru: 'длительность', zh: '时长' },
  'number': { es: 'número', ru: 'число', zh: '数值' },
  'counter': { es: 'contador', ru: 'счётчик', zh: '计数' },
  'text': { es: 'texto', ru: 'текст', zh: '文本' },
  'Ask During': { es: 'Preguntar durante', ru: 'Спрашивать в', zh: '询问时段' },
  'Evening Journal': { es: 'Diario nocturno', ru: 'Вечерний дневник', zh: '晚间日记' },
  'Morning Check-in': { es: 'Registro matutino', ru: 'Утренняя отметка', zh: '早间打卡' },
  'Both Morning & Evening': { es: 'Mañana y noche', ru: 'Утром и вечером', zh: '早晚均询问' },
  'Manual Only': { es: 'Solo manual', ru: 'Только вручную', zh: '仅手动' },
  'Unit': { es: 'Unidad', ru: 'Единица', zh: '单位' },
  'e.g. hrs, mins...': { es: 'ej. h, min...', ru: 'напр. ч, мин...', zh: '例如：小时、分钟...' },
  'Link to Life Area (Optional)': {
    es: 'Vincular a área de vida (Opcional)',
    ru: 'Привязать к сфере жизни (необязательно)',
    zh: '关联生活领域（可选）',
  },
  '-- Standalone Metric --': { es: '-- Métrica independiente --', ru: '-- Отдельная метрика --', zh: '-- 独立指标 --' },
  'Context for what this measures...': {
    es: 'Contexto de lo que mide esta métrica...',
    ru: 'Контекст того, что измеряет эта метрика...',
    zh: '说明此指标衡量的内容...',
  },
  'Save Metric': { es: 'Guardar métrica', ru: 'Сохранить метрику', zh: '保存指标' },
  'Delete this area? Historical journal entries will remain intact.': {
    es: '¿Eliminar esta área? Las entradas históricas del diario permanecerán intactas.',
    ru: 'Удалить эту сферу? Исторические записи дневника останутся нетронутыми.',
    zh: '确定要删除此领域吗？历史日记记录将保持不变。',
  },
  'Delete this metric? Historical recordings will remain intact.': {
    es: '¿Eliminar esta métrica? Los registros históricos permanecerán intactos.',
    ru: 'Удалить эту метрику? Исторические данные останутся нетронутыми.',
    zh: '确定要删除此指标吗？历史记录将保持不变。',
  },

  // Default Life Areas & Metrics (Dynamic)
  'Sleep & Rest': { es: 'Sueño y descanso', ru: 'Сон и отдых', zh: '睡眠与休息' },
  'Foundation for cognitive clarity, emotional regulation, and biological recovery.': {
    es: 'Base para la claridad cognitiva, regulación emocional y recuperación biológica.',
    ru: 'Основа когнитивной ясности, эмоциональной регуляции и биологического восстановления.',
    zh: '认知清晰、情绪调节与生理恢复的基石。',
  },
  'Physical Vitality': { es: 'Vitalidad física', ru: 'Физический тонус', zh: '身体活力' },
  'Movement, nourishment, and bodily energy.': {
    es: 'Movimiento, alimentación y energía corporal.',
    ru: 'Движение, питание и телесная энергия.',
    zh: '运动、营养与身体能量。',
  },
  'Mental Clarity': { es: 'Claridad mental', ru: 'Ясность ума', zh: '思维清晰' },
  'Managing mental noise, reflection, and cognitive bandwidth.': {
    es: 'Gestión del ruido mental, reflexión y ancho de banda cognitivo.',
    ru: 'Управление ментальным шумом, рефлексия и когнитивный ресурс.',
    zh: '管理心理噪音、反思与认知带宽。',
  },
  'Relationship & Connection': { es: 'Relación y conexión', ru: 'Отношения и близость', zh: '关系与联结' },
  'Depth, respect, and presence with partner and loved ones.': {
    es: 'Profundidad, respeto y presencia con pareja y seres queridos.',
    ru: 'Глубина, уважение и присутствие с партнёром и близкими.',
    zh: '与伴侣及挚爱之间的深度、尊重与临在感。',
  },
  'Work & Craft': { es: 'Trabajo y oficio', ru: 'Работа и мастерство', zh: '工作与技艺' },
  'Creating meaningful impact and professional competence.': {
    es: 'Crear impacto significativo y maestría profesional.',
    ru: 'Создание значимого результата и профессиональное мастерство.',
    zh: '创造有意义的影响与精进专业能力。',
  },
  'Build HaruOs Personal Suite': {
    es: 'Construir Suite Personal HaruOs',
    ru: 'Разработка личной системы HaruOs',
    zh: '构建 HaruOs 个人套件',
  },
  'A personal operating system adapting to my life across all devices.': {
    es: 'Un sistema operativo personal que se adapta a mi vida en todos mis dispositivos.',
    ru: 'Личная операционная система, адаптирующаяся к моей жизни на всех устройствах.',
    zh: '适应我多设备生活的个人操作系统。',
  },
  'What changed today in the system architecture?': {
    es: '¿Qué cambió hoy en la arquitectura del sistema?',
    ru: 'Что изменилось сегодня в архитектуре системы?',
    zh: '今天系统架构有哪些变化？',
  },
  '45-Min Focus + 10-Min Walk': {
    es: '45 min de foco + 10 min de caminata',
    ru: '45 мин фокуса + 10 мин прогулки',
    zh: '45 分钟专注 + 10 分钟散步',
  },
  'Test whether taking a real away-from-screen walk every 45 mins prevents 4 PM brain fog.': {
    es: 'Probar si caminar lejos de pantallas cada 45 min evita la niebla mental de las 4 PM.',
    ru: 'Проверить, предотвращает ли прогулка без экрана каждые 45 мин усталость в 16:00.',
    zh: '测试每 45 分钟离开屏幕散步是否能避免下午 4 点脑雾。',
  },
  'Regular short physical resets preserve afternoon cognitive stamina.': {
    es: 'Las pausas físicas breves y regulares preservan la resistencia cognitiva de la tarde.',
    ru: 'Регулярные короткие физические паузы сохраняют когнитивную выносливость днём.',
    zh: '规律的短时身体活动能保持下午的认知耐力。',
  },
  'Audio Journaling Voice Memos': {
    es: 'Notas de voz para diario hablado',
    ru: 'Голосовые заметки для дневника',
    zh: '语音日记备忘录',
  },
  'Experimenting with verbal stream of consciousness capture.': {
    es: 'Experimentando con captura verbal de flujo de conciencia.',
    ru: 'Эксперимент с голосовой фиксацией потока мыслей.',
    zh: '尝试用语音记录意识流想法。',
  },
  'Home & Digital Hygiene': { es: 'Hogar e higiene digital', ru: 'Дом и цифровая гигиена', zh: '居家与数字整洁' },
  'Backups, living space order, and routine errands.': {
    es: 'Copias de seguridad, orden del hogar y tareas rutinarias.',
    ru: 'Резервные копии, порядок дома и повседневные дела.',
    zh: '数据备份、居家秩序与日常琐事。',
  },
  'Overall physiological and mental stamina throughout the day.': {
    es: 'Resistencia fisiológica y mental general durante el día.',
    ru: 'Общая физическая и ментальная выносливость в течение дня.',
    zh: '全天的整体生理与心理精力水平。',
  },
  'Chatter, anxiety, racing thoughts, or calm focus.': {
    es: 'Ruido mental, ansiedad, pensamientos acelerados o calma enfocada.',
    ru: 'Внутренний шум, тревога, поток мыслей или спокойный фокус.',
    zh: '内心杂念、焦虑、思绪纷飞或平静专注。',
  },
  'Hours of sleep obtained last night.': {
    es: 'Horas de sueño dormidas anoche.',
    ru: 'Количество часов сна прошлой ночью.',
    zh: '昨晚获得的睡眠小时数。',
  },
  'Waking Energy': { es: 'Energía al despertar', ru: 'Энергия при пробуждении', zh: '晨起精力' },
  'How rested and ready to engage you feel upon waking.': {
    es: 'Qué tan descansado y listo te sientes al despertar.',
    ru: 'Насколько отдохнувшим вы чувствуете себя после пробуждения.',
    zh: '醒来时感到休息充分和准备投入状态的程度。',
  },
  'Movement / Exercise': { es: 'Movimiento / Ejercicio', ru: 'Движение / Тренировка', zh: '运动 / 锻炼' },
  'Intentional physical activity (walk, gym, yoga, sport).': {
    es: 'Actividad física intencional (caminata, gimnasio, yoga, deporte).',
    ru: 'Осознанная физическая активность (прогулка, зал, йога, спорт).',
    zh: '有意识的身体活动（散步、健身、瑜伽、球类等）。',
  },
  'Deep Study / Craft': { es: 'Estudio profundo / Oficio', ru: 'Глубокая работа / Учёба', zh: '深度研习 / 精进' },
  'Uninterrupted deep focus time on building or learning.': {
    es: 'Tiempo de foco profundo ininterrumpido construyendo o aprendiendo.',
    ru: 'Непрерывный глубокий фокус на создании или обучении.',
    zh: '不受打扰地用于创造或学习的深度专注时间。',
  },

  // =========================================================================
  // DIARY MODULE — QuickCaptureModal
  // =========================================================================
  'State (10s)': { es: 'Estado (10s)', ru: 'Состояние (10 с)', zh: '状态 (10秒)' },
  'Thought Capture': { es: 'Capturar pensamiento', ru: 'Захват мысли', zh: '捕获想法' },
  'State saved.': { es: 'Estado guardado.', ru: 'Состояние сохранено.', zh: '状态已保存。' },
  'Snapshot recorded.': { es: 'Instantánea registrada.', ru: 'Снимок записан.', zh: '快照已记录。' },
  'How are you right now?': { es: '¿Cómo estás ahora mismo?', ru: 'Как вы прямо сейчас?', zh: '此刻你感觉如何？' },
  'Select one or more': { es: 'Selecciona uno o más', ru: 'Выберите один или несколько', zh: '可选择一个或多个' },
  'Optional: What are you doing right now?': {
    es: 'Opcional: ¿Qué estás haciendo ahora mismo?',
    ru: 'Необязательно: чем вы сейчас заняты?',
    zh: '可选：你现在正在做什么？',
  },
  'Record Snapshot': { es: 'Registrar instantánea', ru: 'Записать снимок', zh: '记录快照' },
  'What is occupying your mind? Get it out of your head...': {
    es: '¿Qué ocupa tu mente? Sácalo de tu cabeza...',
    ru: 'Что занимает ваш ум? Выгрузите это из головы...',
    zh: '是什么占据着你的大脑？把它写出来清空思绪...',
  },
  'Classification': { es: 'Clasificación', ru: 'Классификация', zh: '分类' },
  'Link to Area': { es: 'Vincular a un área', ru: 'Привязать к сфере', zh: '关联到领域' },
  '-- No specific area --': { es: '-- Sin área específica --', ru: '-- Без конкретной сферы --', zh: '-- 不指定具体领域 --' },
  'Capture Thought': { es: 'Capturar pensamiento', ru: 'Сохранить мысль', zh: '保存想法' },
  'Note Title...': { es: 'Título de la nota...', ru: 'Заголовок заметки...', zh: '笔记标题...' },
  'Write your note in markdown or plain text...': {
    es: 'Escribe tu nota en Markdown o texto plano...',
    ru: 'Напишите заметку в Markdown или обычном тексте...',
    zh: '使用 Markdown 或纯文本输入笔记...',
  },
  'Create Note': { es: 'Crear nota', ru: 'Создать заметку', zh: '创建笔记' },

  // =========================================================================
  // DIARY MODULE — ReviewsView
  // =========================================================================
  'System Iteration': { es: 'Iteración del sistema', ru: 'Итерация системы', zh: '系统迭代' },
  'Reviews & Retrospectives': { es: 'Revisiones y retrospectivas', ru: 'Обзоры и ретроспективы', zh: '复盘与回顾' },
  'Live → Observe → Record → Review → Adjust ONE variable.': {
    es: 'Vivir → Observar → Registrar → Revisar → Ajustar UNA variable.',
    ru: 'Жить → Наблюдать → Записывать → Анализировать → Менять ОДНУ переменную.',
    zh: '生活 → 观察 → 记录 → 复盘 → 仅调整一个变量。',
  },
  'Start Weekly Review': { es: 'Iniciar revisión semanal', ru: 'Начать недельный обзор', zh: '开始每周复盘' },
  'Weekly System Review': { es: 'Revisión semanal del sistema', ru: 'Еженедельный обзор системы', zh: '每周系统复盘' },
  'Reflecting on the past 7 days ({n} entries recorded)': {
    es: 'Reflexionando sobre los últimos 7 días ({n} entradas registradas)',
    ru: 'Рефлексия за последние 7 дней (записей: {n})',
    zh: '回顾过去 7 天（共记录 {n} 篇）',
  },
  'Avg Energy': { es: 'Energía prom.', ru: 'Ср. энергия', zh: '平均能量' },
  'Avg Mental Noise': { es: 'Ruido mental prom.', ru: 'Ср. шум', zh: '平均心理噪音' },
  'Avg Sleep': { es: 'Sueño prom.', ru: 'Ср. сон', zh: '平均睡眠' },
  'Movement Days': { es: 'Días con movimiento', ru: 'Дней с активностью', zh: '运动天数' },
  'What gave you energy this week?': {
    es: '¿Qué te dio energía esta semana?',
    ru: 'Что давало вам энергию на этой неделе?',
    zh: '本周是什么为你带来了能量？',
  },
  'Activities, environments, interactions, habits...': {
    es: 'Actividades, entornos, conversaciones, hábitos...',
    ru: 'Занятия, обстановка, общение, привычки...',
    zh: '活动、环境、互动、习惯...',
  },
  'What consumed energy?': { es: '¿Qué consumió energía?', ru: 'Что забирало энергию?', zh: '是什么消耗了你的能量？' },
  'Friction, overthinking, unresolved loops...': {
    es: 'Fricción, sobrepensamiento, bucles sin cerrar...',
    ru: 'Трение, перегруженность мыслями, незакрытые циклы...',
    zh: '阻力、过度思考、未闭合的思绪...',
  },
  'What repeated?': { es: '¿Qué se repitió?', ru: 'Что повторялось?', zh: '哪些现象反复出现？' },
  'Patterns or behaviors noticed repeatedly...': {
    es: 'Patrones o comportamientos observados repetidamente...',
    ru: 'Замеченные повторяющиеся паттерны или привычки...',
    zh: '反复观察到的模式或行为...',
  },
  'What worked without forcing it?': {
    es: '¿Qué funcionó sin forzarlo?',
    ru: 'Что получалось естественно, без усилий?',
    zh: '哪些事情无需勉强就自然运转得很好？',
  },
  'Natural momentum and low-resistance actions...': {
    es: 'Impulso natural y acciones de baja resistencia...',
    ru: 'Естественный ритм и действия без сопротивления...',
    zh: '自然的推进力与低阻力行动...',
  },
  'What should change next week?': {
    es: '¿Qué debería cambiar la próxima semana?',
    ru: 'Что стоит изменить на следующей неделе?',
    zh: '下周应该调整什么？',
  },
  'Areas to adjust or let go of...': {
    es: 'Áreas para ajustar o soltar...',
    ru: 'Что скорректировать или отпустить...',
    zh: '需要调整或放下的事项...',
  },
  'What is the ONE important change for the next iteration?': {
    es: '¿Cuál es EL único cambio importante para la próxima iteración?',
    ru: 'Какое ОДНО важное изменение вы выберете на следующий цикл?',
    zh: '下一周期唯一一个重要的调整是什么？',
  },
  'Avoid changing multiple things at once. Select one variable to tune.': {
    es: 'Evita cambiar varias cosas a la vez. Elige una sola variable para ajustar.',
    ru: 'Не меняйте всё сразу. Выберите одну переменную для настройки.',
    zh: '避免同时改动多项变量，仅选择一个关键变量进行微调。',
  },
  'e.g. Stop looking at phone before breakfast...': {
    es: 'ej. Dejar de mirar el teléfono antes del desayuno...',
    ru: 'напр. Не брать телефон в руки до завтрака...',
    zh: '例如：早餐前不看手机...',
  },
  'Review Saved!': { es: '¡Revisión guardada!', ru: 'Обзор сохранён!', zh: '复盘已保存！' },
  'Complete Review': { es: 'Completar revisión', ru: 'Завершить обзор', zh: '完成复盘' },
  'Past Iterations & Reviews': {
    es: 'Iteraciones y revisiones anteriores',
    ru: 'Прошлые итерации и обзоры',
    zh: '历史迭代与复盘',
  },
  'No reviews completed yet. Conduct your first weekly review anytime!': {
    es: 'Aún no hay revisiones completadas. ¡Realiza tu primera revisión semanal cuando quieras!',
    ru: 'Обзоров пока нет. Проведите свой первый еженедельный обзор в любое время!',
    zh: '尚未完成任何复盘，随时可以开始你的第一次每周复盘！',
  },
  'Week of {date}': { es: 'Semana del {date}', ru: 'Неделя с {date}', zh: '{date} 所在周' },
  'The One Chosen Change:': { es: 'El único cambio elegido:', ru: 'Выбранное изменение:', zh: '选定的唯一调整：' },
  'Gave Energy:': { es: 'Dio energía:', ru: 'Давало энергию:', zh: '带来能量：' },
  'Consumed Energy:': { es: 'Consumió energía:', ru: 'Забирало энергию:', zh: '消耗能量：' },
  'Worked Naturally:': { es: 'Funcionó naturalmente:', ru: 'Работало естественно:', zh: '自然运转：' },
  'Repeated:': { es: 'Se repitió:', ru: 'Повторялось:', zh: '反复出现：' },

  // =========================================================================
  // REVIEW MODULE — ReviewModule, ReviewReportView, HistoricalReviewsView, AiExportModal
  // =========================================================================
  'Weekly Review ({start} – {end})': {
    es: 'Revisión semanal ({start} – {end})',
    ru: 'Недельный обзор ({start} – {end})',
    zh: '每周复盘 ({start} – {end})',
  },
  '14-Day Review ({start} – {end})': {
    es: 'Revisión de 14 días ({start} – {end})',
    ru: 'Обзор за 14 дней ({start} – {end})',
    zh: '14 天复盘 ({start} – {end})',
  },
  '30-Day Review ({start} – {end})': {
    es: 'Revisión de 30 días ({start} – {end})',
    ru: 'Обзор за 30 дней ({start} – {end})',
    zh: '30 天复盘 ({start} – {end})',
  },
  'Custom Review ({start} – {end})': {
    es: 'Revisión personalizada ({start} – {end})',
    ru: 'Произвольный обзор ({start} – {end})',
    zh: '自定义复盘 ({start} – {end})',
  },
  'Review report & decision successfully saved to history.': {
    es: 'Informe de revisión y decisión guardados correctamente en el historial.',
    ru: 'Отчёт обзора и решение сохранены в историю.',
    zh: '复盘报告与决策已成功保存至历史记录。',
  },
  'Section 1 — System Snapshot': {
    es: 'Sección 1 — Instantánea del sistema',
    ru: 'Раздел 1 — Снимок системы',
    zh: '第 1 部分 — 系统快照',
  },
  'Period: {label}': { es: 'Período: {label}', ru: 'Период: {label}', zh: '周期：{label}' },
  '{start} to {end} ({days} days)': {
    es: '{start} a {end} ({days} días)',
    ru: '{start} — {end} ({days} дн.)',
    zh: '{start} 至 {end}（{days} 天）',
  },
  '{start} to {end}': { es: '{start} a {end}', ru: '{start} — {end}', zh: '{start} 至 {end}' },
  'No overall score calculated': {
    es: 'Sin puntuación global calculada',
    ru: 'Общий балл не рассчитывается',
    zh: '不计算综合评分',
  },
  'Journal Entries': { es: 'Entradas del diario', ru: 'Записи дневника', zh: '日记条目' },
  'days active': { es: 'días activos', ru: 'активных дней', zh: '活跃天数' },
  'State Check-ins': { es: 'Registros de estado', ru: 'Отметки состояний', zh: '状态打卡' },
  'Range: {min}–{max}': { es: 'Rango: {min}–{max}', ru: 'Диапазон: {min}–{max}', zh: '范围：{min}–{max}' },
  'Stable': { es: 'Estable', ru: 'Стабильно', zh: '稳定' },
  'Sleep': { es: 'Sueño', ru: 'Сон', zh: '睡眠' },
  'average': { es: 'promedio', ru: 'в среднем', zh: '平均' },
  'Exercise': { es: 'Ejercicio', ru: 'Тренировки', zh: '运动' },
  'sessions recorded': { es: 'sesiones registradas', ru: 'сессий записано', zh: '次已记录' },

  'Section 2 — Dynamic Pillars': {
    es: 'Sección 2 — Pilares dinámicos',
    ru: 'Раздел 2 — Динамические опоры',
    zh: '第 2 部分 — 动态支柱',
  },
  'Active Foundational Telemetry': {
    es: 'Telemetría fundacional activa',
    ru: 'Активная базовая телеметрия',
    zh: '活跃基础遥测',
  },
  'Biological recovery': { es: 'Recuperación biológica', ru: 'Биологическое восстановление', zh: '生理恢复' },
  'Average duration:': { es: 'Duración promedio:', ru: 'Средняя длительность:', zh: '平均时长：' },
  'Average sleep time:': { es: 'Hora promedio de dormir:', ru: 'Среднее время отбоя:', zh: '平均入睡时间：' },
  'Average wake time:': { es: 'Hora promedio de despertar:', ru: 'Среднее время подъёма:', zh: '平均起床时间：' },
  'Previous week bedtime:': { es: 'Hora de dormir semana anterior:', ru: 'Отбой на прошлой неделе:', zh: '上周入睡时间：' },
  'Shift: Bedtime shifted ~33 min earlier.': {
    es: 'Cambio: La hora de dormir se adelantó ~33 min.',
    ru: 'Сдвиг: отбой сместился примерно на 33 мин раньше.',
    zh: '变化：入睡时间提前了约 33 分钟。',
  },
  'Health & Vitality': { es: 'Salud y vitalidad', ru: 'Здоровье и тонус', zh: '健康与活力' },
  'Movement & bodily energy': { es: 'Movimiento y energía corporal', ru: 'Движение и телесная энергия', zh: '运动与身体能量' },
  'Exercise sessions:': { es: 'Sesiones de ejercicio:', ru: 'Тренировки:', zh: '运动次数：' },
  '{n} sessions': { es: '{n} sesiones', ru: '{n} сессий', zh: '{n} 次' },
  'Previous week:': { es: 'Semana anterior:', ru: 'Прошлая неделя:', zh: '上周：' },
  'Nutrition days:': { es: 'Días de nutrición:', ru: 'Дни питания:', zh: '饮食记录天数：' },
  '{n} days recorded': { es: '{n} días registrados', ru: 'записано дней: {n}', zh: '已记录 {n} 天' },
  'Vitality: +1 session vs prior period.': {
    es: 'Vitalidad: +1 sesión respecto al período anterior.',
    ru: 'Тонус: +1 сессия к прошлому периоду.',
    zh: '活力：较上一周期增加 1 次运动。',
  },
  'Relationship': { es: 'Relación', ru: 'Отношения', zh: '关系' },
  'No combined single score': { es: 'Sin puntuación combinada única', ru: 'Без единого сводного балла', zh: '不合并为单一分数' },
  'Average Connection:': { es: 'Conexión promedio:', ru: 'Средняя связь:', zh: '平均联结：' },
  'Average Autonomy:': { es: 'Autonomía promedio:', ru: 'Средняя автономия:', zh: '平均自主性：' },
  'Average Respect:': { es: 'Respeto promedio:', ru: 'Среднее уважение:', zh: '平均尊重：' },
  'Facts recorded before interpretations.': {
    es: 'Hechos registrados antes que interpretaciones.',
    ru: 'Факты фиксируются до интерпретаций.',
    zh: '先记录事实，再做解读。',
  },

  'Section 3 — Active Projects': {
    es: 'Sección 3 — Proyectos activos',
    ru: 'Раздел 3 — Активные проекты',
    zh: '第 3 部分 — 活跃项目',
  },
  'Craft & Temporary Goals': {
    es: 'Oficio y objetivos temporales',
    ru: 'Мастерство и временные цели',
    zh: '技艺与阶段性目标',
  },
  'No judgment on velocity': { es: 'Sin juicios sobre la velocidad', ru: 'Без оценки скорости', zh: '不评判推进速度' },
  'Progress & Notes:': { es: 'Avance y notas:', ru: 'Прогресс и заметки:', zh: '进展与笔记：' },

  'Section 4 — Active Experiments': {
    es: 'Sección 4 — Experimentos activos',
    ru: 'Раздел 4 — Активные эксперименты',
    zh: '第 4 部分 — 活跃实验',
  },
  'Hypotheses Being Tested': {
    es: 'Hipótesis en evaluación',
    ru: 'Проверяемые гипотезы',
    zh: '正在测试的假设',
  },
  'Distinguishes Data vs Interpretation': {
    es: 'Distingue datos de interpretación',
    ru: 'Отделяет данные от интерпретаций',
    zh: '区分数据与解读',
  },
  'Review date: {date} • {n} research sessions': {
    es: 'Fecha de revisión: {date} • {n} sesiones de observación',
    ru: 'Дата обзора: {date} • исследовательских сессий: {n}',
    zh: '复盘日期：{date} • {n} 次观察记录',
  },
  'Status: {status}': { es: 'Estado: {status}', ru: 'Статус: {status}', zh: '状态：{status}' },
  'testing': { es: 'En prueba', ru: 'Тестирование', zh: '测试中' },
  'validated': { es: 'Validado', ru: 'Подтверждено', zh: '已验证' },
  'rejected': { es: 'Descartado', ru: 'Отклонено', zh: '已否决' },
  'extended': { es: 'Extendido', ru: 'Продлено', zh: '已延长' },
  'moved_to_project': { es: 'Pasado a proyecto', ru: 'В проект', zh: '已转项目' },
  'moved_to_incubation': { es: 'En incubación', ru: 'В инкубацию', zh: '已转孵化' },
  'Data / Evidence Collected:': {
    es: 'Datos / Evidencia recopilada:',
    ru: 'Собранные данные / факты:',
    zh: '已收集的数据 / 证据：',
  },
  'Unanswered Questions:': {
    es: 'Preguntas sin responder:',
    ru: 'Открытые вопросы:',
    zh: '待解答的问题：',
  },

  'Section 5 — State Distribution': {
    es: 'Sección 5 — Distribución de estados',
    ru: 'Раздел 5 — Распределение состояний',
    zh: '第 5 部分 — 状态分布',
  },
  'Recorded Snapshots ({n} check-ins)': {
    es: 'Instantáneas registradas ({n} registros)',
    ru: 'Записанные снимки ({n} отметок)',
    zh: '已记录快照（{n} 次打卡）',
  },
  'Not classified as good or bad': {
    es: 'Sin clasificar como bueno o malo',
    ru: 'Не делится на «хорошо» и «плохо»',
    zh: '不以好坏进行评判',
  },
  'Most common state recorded during this period:': {
    es: 'Estado más frecuente registrado en este período:',
    ru: 'Самое частое состояние за этот период:',
    zh: '本周期最常记录的状态：',
  },

  'Section 6 — Observed Associations': {
    es: 'Sección 6 — Asociaciones observadas',
    ru: 'Раздел 6 — Наблюдаемые связи',
    zh: '第 6 部分 — 观察到的关联',
  },
  'Descriptive Telemetry Correlations': {
    es: 'Correlaciones descriptivas de telemetría',
    ru: 'Описательные корреляции телеметрии',
    zh: '描述性遥测相关性',
  },
  'Sample size n reported': {
    es: 'Con tamaño de muestra n reportado',
    ru: 'С указанием размера выборки n',
    zh: '已标注样本量 n',
  },

  'Section 7 — Changes From Previous Period': {
    es: 'Sección 7 — Cambios respecto al período anterior',
    ru: 'Раздел 7 — Изменения к прошлому периоду',
    zh: '第 7 部分 — 较上一周期的变化',
  },
  'Period-Over-Period Shifts': {
    es: 'Variaciones entre períodos',
    ru: 'Сдвиги между периодами',
    zh: '跨周期变化',
  },
  'average duration': { es: 'duración promedio', ru: 'средняя длительность', zh: '平均时长' },
  'Average Bedtime': { es: 'Hora de dormir prom.', ru: 'Ср. время отбоя', zh: '平均入睡时间' },
  'shifted earlier': { es: 'más temprano', ru: 'раньше', zh: '提前' },
  'sessions': { es: 'sesiones', ru: 'сессий', zh: '次' },
  'average /10': { es: 'promedio /10', ru: 'среднее /10', zh: '平均 /10' },
  'Project Study': { es: 'Estudio de proyectos', ru: 'Работа по проектам', zh: '项目研习' },

  'Section 8 — Journal Signals': {
    es: 'Sección 8 — Señales del diario',
    ru: 'Раздел 8 — Сигналы дневника',
    zh: '第 8 部分 — 日记信号',
  },
  'Semantic Text-Frequency Observations': {
    es: 'Observaciones de frecuencia semántica',
    ru: 'Частотные наблюдения по текстам',
    zh: '语义高频主题观察',
  },
  'Observations from journal responses without psychological diagnoses.': {
    es: 'Observaciones de respuestas del diario sin diagnósticos psicológicos.',
    ru: 'Наблюдения по записям дневника без психологических диагнозов.',
    zh: '基于日记文本的客观观察，不做任何心理诊断。',
  },
  'Frequently Mentioned:': { es: 'Mencionado con frecuencia:', ru: 'Часто упоминалось:', zh: '高频提及：' },
  'New Topics:': { es: 'Nuevos temas:', ru: 'Новые темы:', zh: '新出现的主题：' },
  'Repeated Friction:': { es: 'Fricción repetida:', ru: 'Повторяющееся трение:', zh: '重复出现的阻力：' },

  'Section 9 — Invisible Maintenance': {
    es: 'Sección 9 — Mantenimiento invisible',
    ru: 'Раздел 9 — Невидимая поддержка',
    zh: '第 9 部分 — 隐形维护',
  },
  'Work That Maintained Life Order': {
    es: 'Trabajo que mantuvo el orden vital',
    ru: 'Дела, поддерживавшие порядок в жизни',
    zh: '维持生活秩序的基础工作',
  },
  'Prevents interpreting "no project progress" as "nothing happened".': {
    es: 'Evita interpretar "sin avance en proyectos" como "no pasó nada".',
    ru: 'Не даёт принять отсутствие прогресса в проектах за «ничего не происходило».',
    zh: '避免将“项目暂无进展”误读为“什么都没发生”。',
  },
  'Maintenance Areas:': { es: 'Áreas de mantenimiento:', ru: 'Сферы поддержки:', zh: '维护领域：' },
  'Documented Tasks:': { es: 'Tareas documentadas:', ru: 'Зафиксированные дела:', zh: '已记录事项：' },

  'Section 10 — System Questions': {
    es: 'Sección 10 — Preguntas del sistema',
    ru: 'Раздел 10 — Системные вопросы',
    zh: '第 10 部分 — 系统提问',
  },
  'Human Retrospective Reflection': {
    es: 'Reflexión retrospectiva humana',
    ru: 'Человеческая ретроспективная рефлексия',
    zh: '主观回顾与反思',
  },
  'Answer whatever is relevant — no requirement to answer all.': {
    es: 'Responde solo lo relevante — no es obligatorio contestar todo.',
    ru: 'Отвечайте только на важное — заполнять всё необязательно.',
    zh: '仅回答相关问题即可，无需全部填写。',
  },
  'What gave you energy?': { es: '¿Qué te dio energía?', ru: 'Что давало энергию?', zh: '什么为你带来了能量？' },
  'Activities, people, progress...': {
    es: 'Actividades, personas, avances...',
    ru: 'Занятия, люди, прогресс...',
    zh: '活动、人物、进展...',
  },
  'Friction, drags, draining loops...': {
    es: 'Fricción, cargas, bucles agotadores...',
    ru: 'Трение, рутина, истощающие циклы...',
    zh: '阻力、拖累、消耗精力的循环...',
  },
  'Patterns, recurring situations...': {
    es: 'Patrones, situaciones recurrentes...',
    ru: 'Паттерны, повторяющиеся ситуации...',
    zh: '规律、反复出现的情境...',
  },
  'What felt unnecessarily difficult?': {
    es: '¿Qué se sintió innecesariamente difícil?',
    ru: 'Что казалось неоправданно сложным?',
    zh: '什么事情感觉不必要地困难？',
  },
  "Friction that didn't need to be there...": {
    es: 'Fricción que no tenía por qué existir...',
    ru: 'Трение, которого можно было избежать...',
    zh: '原本可以避免的摩擦...',
  },
  'What worked naturally?': { es: '¿Qué funcionó con naturalidad?', ru: 'Что шло естественно?', zh: '什么自然顺畅地运转？' },
  'Flowed without forcing willpower...': {
    es: 'Fluyó sin forzar la fuerza de voluntad...',
    ru: 'Получалось без волевого давления...',
    zh: '无需消耗意志力便自然推进...',
  },
  'Do you feel overloaded, stable, or underloaded?': {
    es: '¿Te sientes sobrecargado, estable o subcargado?',
    ru: 'Вы чувствуете перегрузку, стабильность или недогрузку?',
    zh: '你当前感觉过载、稳定还是负荷不足？',
  },
  'underloaded': { es: 'Subcargado', ru: 'Недогрузка', zh: '负荷偏低' },
  'stable': { es: 'Estable', ru: 'Стабильно', zh: '稳定' },
  'overloaded': { es: 'Sobrecargado', ru: 'Перегрузка', zh: '过载' },

  'Section 11 — Decision (The Core Loop Close)': {
    es: 'Sección 11 — Decisión (Cierre del bucle central)',
    ru: 'Раздел 11 — Решение (завершение цикла)',
    zh: '第 11 部分 — 决策（核心闭环）',
  },
  'What should happen next?': { es: '¿Qué debería pasar ahora?', ru: 'Что делать дальше?', zh: '接下来应该怎么做？' },
  'Only one primary system change should be encouraged per review iteration.': {
    es: 'Se recomienda realizar como máximo un cambio principal por iteración de revisión.',
    ru: 'За одну итерацию обзора рекомендуется вносить не более одного ключевого изменения.',
    zh: '每次复盘周期仅建议推行一项核心系统调整。',
  },
  'Keep system unchanged': { es: 'Mantener el sistema sin cambios', ru: 'Оставить систему без изменений', zh: '保持系统不变' },
  'Preserve stable rhythm': { es: 'Preservar el ritmo estable', ru: 'Сохранить устойчивый ритм', zh: '维持稳定节奏' },
  'Observe something more closely': { es: 'Observar algo más de cerca', ru: 'Наблюдать внимательнее', zh: '更细致地观察某项变量' },
  'Accumulate more telemetry': { es: 'Acumular más telemetría', ru: 'Накопить больше телеметрии', zh: '积累更多遥测数据' },
  'Modify ONE variable': { es: 'Modificar UNA variable', ru: 'Изменить ОДНУ переменную', zh: '调整一个变量' },
  'Focus on single-variable iteration': { es: 'Iteración de una sola variable', ru: 'Фокус на одном изменении', zh: '聚焦单变量迭代' },
  'Archive something': { es: 'Archivar algo', ru: 'Архивировать лишнее', zh: '归档某项内容' },
  'Remove an area or project': { es: 'Retirar un área o proyecto', ru: 'Убрать сферу или проект', zh: '移除某个领域或项目' },
  'Activate something': { es: 'Activar algo', ru: 'Активировать что-то', zh: '激活某项内容' },
  'Promote from incubation': { es: 'Promover desde incubación', ru: 'Поднять из инкубации', zh: '从孵化区提升为活跃项' },
  "I don't know yet": { es: 'Aún no lo sé', ru: 'Пока не знаю', zh: '暂时还不确定' },
  'Allow intuition to settle': { es: 'Dejar que la intuición madure', ru: 'Дать интуиции устояться', zh: '给直觉一点沉淀时间' },
  'What ONE variable?': { es: '¿Cuál es esa ÚNICA variable?', ru: 'Какая ОДНА переменная?', zh: '是哪一个变量？' },
  'e.g. Mandatory 10-minute walk after 3 PM to preserve evening clarity.': {
    es: 'ej. Caminata obligatoria de 10 minutos tras las 3 PM para preservar claridad nocturna.',
    ru: 'напр. Обязательная 10-минутная прогулка после 15:00 для вечерней ясности.',
    zh: '例如：下午 3 点后固定散步 10 分钟以保持晚间思维清晰。',
  },
  'Rule: Change only one variable at a time so you know what caused the shift.': {
    es: 'Regla: Cambia solo una variable a la vez para saber qué causó el cambio.',
    ru: 'Правило: меняйте только одну переменную за раз, чтобы понимать причину сдвига.',
    zh: '原则：每次只改变一个变量，这样才能清楚是什么带来了变化。',
  },
  'Core Loop: Live → Observe → Record → Review → Decide → Live Again': {
    es: 'Bucle central: Vivir → Observar → Registrar → Revisar → Decidir → Vivir de nuevo',
    ru: 'Основной цикл: Жить → Наблюдать → Записывать → Обзор → Решение → Жить дальше',
    zh: '核心闭环：生活 → 观察 → 记录 → 复盘 → 决策 → 继续生活',
  },
  'Generate AI Report': { es: 'Generar informe IA', ru: 'Создать ИИ-отчёт', zh: '生成 AI 报告' },
  'Save Review': { es: 'Guardar revisión', ru: 'Сохранить обзор', zh: '保存复盘' },

  // HistoricalReviewsView
  'No Historical Reviews Saved Yet': {
    es: 'Aún no hay revisiones guardadas',
    ru: 'Сохранённых обзоров пока нет',
    zh: '尚未保存任何历史复盘',
  },
  'Generate a review for any period and click ': {
    es: 'Genera una revisión para cualquier período y haz clic en ',
    ru: 'Сформируйте обзор за любой период и нажмите ',
    zh: '为任意周期生成复盘并点击',
  },
  ' to accumulate historical system comparisons.': {
    es: ' para acumular comparaciones históricas del sistema.',
    ru: ', чтобы накапливать историю сравнений системы.',
    zh: '以积累跨周期的历史系统对比。',
  },
  'Historical System Telemetry': {
    es: 'Telemetría histórica del sistema',
    ru: 'Историческая телеметрия системы',
    zh: '历史系统遥测',
  },
  'Saved Reviews & Multi-Period Trends': {
    es: 'Revisiones guardadas y tendencias multi-período',
    ru: 'Сохранённые обзоры и динамика периодов',
    zh: '已保存复盘与多周期趋势',
  },
  'Compare period-over-period system iterations to observe how variables shift over months.': {
    es: 'Compara iteraciones entre períodos para observar cómo cambian las variables con los meses.',
    ru: 'Сравнивайте итерации между периодами, чтобы видеть динамику переменных по месяцам.',
    zh: '对比跨周期系统迭代，观察各变量在数月间的演变趋势。',
  },
  'Total Reviews': { es: 'Total de revisiones', ru: 'Всего обзоров', zh: '复盘总数' },
  '{n} saved': { es: '{n} guardadas', ru: 'сохранено: {n}', zh: '已保存 {n} 份' },
  'longitudinal iterations': { es: 'iteraciones longitudinales', ru: 'долгосрочных итераций', zh: '长期迭代' },
  'System Stability': { es: 'Estabilidad del sistema', ru: 'Стабильность системы', zh: '系统稳定性' },
  '{n}% stable': { es: '{n}% estable', ru: '{n}% стабильно', zh: '{n}% 稳定' },
  'overload avoidance': { es: 'prevención de sobrecarga', ru: 'без перегрузки', zh: '避免过载率' },
  'Core Decisions': { es: 'Decisiones centrales', ru: 'Ключевые решения', zh: '核心决策' },
  'single-variable adjustments': {
    es: 'ajustes de una sola variable',
    ru: 'однопеременных настроек',
    zh: '单变量微调次数',
  },
  'Review Log ({n})': { es: 'Registro de revisiones ({n})', ru: 'Журнал обзоров ({n})', zh: '复盘日志 ({n})' },
  'Delete this saved review?': {
    es: '¿Eliminar esta revisión guardada?',
    ru: 'Удалить этот сохранённый обзор?',
    zh: '确定要删除这份已保存的复盘吗？',
  },
  'Noise': { es: 'Ruido', ru: 'Шум', zh: '噪音' },
  'Single Variable Decided:': {
    es: 'Variable única decidida:',
    ru: 'Выбранная переменная:',
    zh: '选定的单一变量：',
  },

  // AiExportModal
  'Self-Contained AI Report': {
    es: 'Informe IA autocontenido',
    ru: 'Автономный ИИ-отчёт',
    zh: '自包含 AI 分析报告',
  },
  'Ready to paste into external AI assistants (Claude, ChatGPT, Gemini). No prior context required.': {
    es: 'Listo para pegar en asistentes de IA externos (Claude, ChatGPT, Gemini). Sin contexto previo.',
    ru: 'Готов к вставке во внешние ИИ-ассистенты (Claude, ChatGPT, Gemini). Без предварительного контекста.',
    zh: '可直接粘贴至外部 AI 助手（Claude、ChatGPT、Gemini），无需任何前置上下文。',
  },
  'External AI Prompt Architecture:': {
    es: 'Arquitectura de prompt para IA externa:',
    ru: 'Архитектура промпта для внешнего ИИ:',
    zh: '外部 AI 提示词架构：',
  },
  'This report provides structured telemetry, separating observations from interpretations. It instructs the AI to preserve system stability and suggest changing at most ': {
    es: 'Este informe ofrece telemetría estructurada que separa observaciones de interpretaciones. Instruye a la IA a preservar la estabilidad del sistema y sugerir cambiar como máximo ',
    ru: 'Этот отчёт содержит структурированную телеметрию, отделяя наблюдения от интерпретаций. Он просит ИИ сохранять стабильность системы и предлагать менять максимум ',
    zh: '本报告提供结构化遥测数据，将客观观察与主观解读分离，并指示 AI 优先保持系统稳定，最多仅建议调整',
  },
  'one single variable': {
    es: 'una sola variable',
    ru: 'одну переменную',
    zh: '一个单一变量',
  },
  'Download .txt': { es: 'Descargar .txt', ru: 'Скачать .txt', zh: '下载 .txt' },
  'JSON Export': { es: 'Exportar JSON', ru: 'Экспорт JSON', zh: '导出 JSON' },
  'Copy as Markdown': { es: 'Copiar como Markdown', ru: 'Копировать Markdown', zh: '复制为 Markdown' },
  'Copied Markdown!': { es: '¡Markdown copiado!', ru: 'Markdown скопирован!', zh: '已复制 Markdown！' },
  'Copy Report': { es: 'Copiar informe', ru: 'Копировать отчёт', zh: '复制报告' },
  'Copied to Clipboard!': { es: '¡Copiado al portapapeles!', ru: 'Скопировано!', zh: '已复制到剪贴板！' },

  // Default seeded Review Engine strings (dynamic lookup so saved seeded reviews also localize)
  'Weekly Review (Sep 20 – Sep 26)': {
    es: 'Revisión semanal (20 sep – 26 sep)',
    ru: 'Недельный обзор (20 сен – 26 сен)',
    zh: '每周复盘（9月20日 – 9月26日）',
  },
  'Module 2 → Module 3 progress documented.': {
    es: 'Progreso del Módulo 2 → Módulo 3 documentado.',
    ru: 'Зафиксирован переход от Модуля 2 к Модулю 3.',
    zh: '已记录模块 2 → 模块 3 的推进进度。',
  },
  'Applied state telemetry architecture and interactive visual cards.': {
    es: 'Aplicada arquitectura de telemetría de estado y tarjetas visuales interactivas.',
    ru: 'Применена архитектура телеметрии состояний и интерактивные карточки.',
    zh: '已应用状态遥测架构与交互式可视化卡片。',
  },
  'Regular 10-min walks prevented typical 4 PM cognitive drop.': {
    es: 'Las caminatas regulares de 10 min evitaron la caída cognitiva habitual de las 4 PM.',
    ru: 'Регулярные 10-минутные прогулки предотвратили типичный спад в 16:00.',
    zh: '规律的 10 分钟散步有效避免了下午 4 点的认知下滑。',
  },
  'Physical state check-ins corroborated reduced afternoon noise.': {
    es: 'Los registros de estado corroboraron menor ruido mental por la tarde.',
    ru: 'Отметки состояния подтвердили снижение дневного ментального шума.',
    zh: '状态打卡数据印证了下午心理噪音的下降。',
  },
  'Impact on late-evening sleep latency when walks occur after 5 PM.': {
    es: 'Impacto en la latencia del sueño nocturno al caminar después de las 5 PM.',
    ru: 'Влияние прогулок после 17:00 на скорость засыпания вечером.',
    zh: '下午 5 点后散步对晚间入睡潜伏期的影响。',
  },
  'Optimal duration between focus intervals.': {
    es: 'Duración óptima entre intervalos de enfoque.',
    ru: 'Оптимальная пауза между интервалами фокуса.',
    zh: '专注间隔之间的最佳休息时长。',
  },
  'Movement & Check-in Energy': {
    es: 'Movimiento y energía en registros',
    ru: 'Движение и энергия в отметках',
    zh: '运动与打卡能量',
  },
  'Sleep Duration & Mental Noise': {
    es: 'Duración del sueño y ruido mental',
    ru: 'Длительность сна и ментальный шум',
    zh: '睡眠时长与心理噪音',
  },
  'Exercise days': { es: 'Días con ejercicio', ru: 'Дни с тренировкой', zh: '运动日' },
  'Non-exercise days': { es: 'Días sin ejercicio', ru: 'Дни без тренировки', zh: '非运动日' },
  'Sleep ≥ 7 hours': { es: 'Sueño ≥ 7 horas', ru: 'Сон ≥ 7 часов', zh: '睡眠 ≥ 7 小时' },
  'Sleep < 7 hours': { es: 'Sueño < 7 horas', ru: 'Сон < 7 часов', zh: '睡眠 < 7 小时' },
  'Insufficient data for a definitive pattern; the available telemetry shows higher recorded energy on active days.': {
    es: 'Datos insuficientes para un patrón definitivo; la telemetría disponible muestra mayor energía en días activos.',
    ru: 'Недостаточно данных для точного вывода; имеющаяся телеметрия показывает более высокую энергию в активные дни.',
    zh: '数据尚不足以确认明确规律；现有遥测显示活跃日的记录能量更高。',
  },
  'The available data suggests mental noise was lower after nights with 7+ hours of sleep.': {
    es: 'Los datos disponibles sugieren que el ruido mental fue menor tras noches con 7+ horas de sueño.',
    ru: 'Доступные данные указывают на более низкий ментальный шум после сна от 7 часов.',
    zh: '现有数据显示，睡眠达到 7 小时以上后次日心理噪音更低。',
  },
  'Sleep schedule and light hygiene': {
    es: 'Horario de sueño e higiene lumínica',
    ru: 'Режим сна и световая гигиена',
    zh: '睡眠作息与光线卫生',
  },
  'Work interruptions and flow recovery': {
    es: 'Interrupciones laborales y recuperación de flujo',
    ru: 'Прерывания в работе и возврат в поток',
    zh: '工作打断与心流恢复',
  },
  'HaruOs module architecture and feature progression': {
    es: 'Arquitectura modular de HaruOs y avance de funciones',
    ru: 'Модульная архитектура HaruOs и развитие функций',
    zh: 'HaruOs 模块架构与功能推进',
  },
  'Digital telemetry cross-referencing': {
    es: 'Cruce de telemetría digital',
    ru: 'Перекрёстный анализ телеметрии',
    zh: '数字遥测交叉关联',
  },
  'Audio journaling / voice memos incubation': {
    es: 'Incubación de diario en audio / notas de voz',
    ru: 'Инкубация голосового дневника / аудиозаметок',
    zh: '语音日记 / 语音备忘录孵化',
  },
  'Difficulty disconnecting mentally before midnight': {
    es: 'Dificultad para desconectar mentalmente antes de medianoche',
    ru: 'Сложность ментально отключиться до полуночи',
    zh: '午夜前难以在心理上彻底断开工作',
  },
  'Task-switching fragmentation during afternoon sprint': {
    es: 'Fragmentación por cambio de tareas en la tarde',
    ru: 'Фрагментация из-за переключения задач днём',
    zh: '下午冲刺期间因频繁切换任务导致的碎片化',
  },
  'Home & living space order': {
    es: 'Orden del hogar y espacio vital',
    ru: 'Порядок дома и в жилом пространстве',
    zh: '居家与生活空间秩序',
  },
  'Digital hygiene & backups': {
    es: 'Higiene digital y copias de seguridad',
    ru: 'Цифровая гигиена и резервные копии',
    zh: '数字整洁与数据备份',
  },
  'Routine administration': {
    es: 'Administración rutinaria',
    ru: 'Текущие организационные дела',
    zh: '日常事务管理',
  },
  'Cleaned and organized home office workspace.': {
    es: 'Limpié y organicé el espacio de trabajo en casa.',
    ru: 'Прибрал и организовал домашнее рабочее место.',
    zh: '清理并整理了家庭办公桌面。',
  },
  'Digital archive maintenance and system backups verified.': {
    es: 'Mantenimiento del archivo digital y copias de seguridad verificadas.',
    ru: 'Проведено обслуживание цифрового архива и проверены бэкапы.',
    zh: '完成了数字归档维护并验证了系统备份。',
  },
  'Completing State check-in flow and deep focus sprints.': {
    es: 'Completar el flujo de registro de estados y bloques de foco profundo.',
    ru: 'Завершение потока отметок состояния и сессий глубокого фокуса.',
    zh: '完成状态打卡流程与深度专注冲刺。',
  },
  'Context-switching and afternoon meetings without physical reset.': {
    es: 'Cambios de contexto y reuniones vespertinas sin pausa física.',
    ru: 'Переключение контекста и дневные встречи без физической паузы.',
    zh: '上下文切换以及没有身体活动缓冲的下午会议。',
  },
  'Evening wind-down routine shifted earlier successfully.': {
    es: 'La rutina de relajación nocturna se adelantó con éxito.',
    ru: 'Вечерняя рутина расслабления успешно сместилась на более раннее время.',
    zh: '晚间放松流程成功提前。',
  },
  'Starting tasks when mental noise exceeded 6.': {
    es: 'Iniciar tareas cuando el ruido mental superaba 6.',
    ru: 'Начинать задачи, когда ментальный шум превышал 6.',
    zh: '当心理噪音超过 6 时启动任务。',
  },
  '10-30s State check-ins throughout the day.': {
    es: 'Registros rápidos de estado de 10-30s durante el día.',
    ru: 'Быстрые отметки состояния за 10–30 секунд в течение дня.',
    zh: '全天 10-30 秒的快速状态打卡。',
  },
  'Mandatory 10-minute walk after 3 PM to preserve evening clarity.': {
    es: 'Caminata obligatoria de 10 minutos tras las 3 PM para preservar la claridad nocturna.',
    ru: 'Обязательная 10-минутная прогулка после 15:00 для сохранения вечерней ясности.',
    zh: '下午 3 点后固定散步 10 分钟以保持晚间清晰度。',
  },
  // Live WYSIWYG Rich Markdown Editor additions
  'Visual': { es: 'Visual', ru: 'Визуальный', zh: '可视化' },
  'Markdown': { es: 'Markdown', ru: 'Markdown', zh: 'Markdown' },
  'Delete table': { es: 'Eliminar tabla', ru: 'Удалить таблицу', zh: '删除表格' },
  'Remove image': { es: 'Quitar imagen', ru: 'Удалить изображение', zh: '移除图片' },
  'View full size': { es: 'Ver tamaño completo', ru: 'Открыть полностью', zh: '查看大图' },
  'Underline (Cmd+U)': { es: 'Subrayado (Cmd+U)', ru: 'Подчёркнутый (Cmd+U)', zh: '下划线 (Cmd+U)' },
  'Underline': { es: 'Subrayado', ru: 'Подчёркнутый', zh: '下划线' },
  'Paste URL (https://...)': { es: 'Pegar URL (https://...)', ru: 'Вставьте URL (https://...)', zh: '粘贴链接 (https://...)' },
  'Apply': { es: 'Aplicar', ru: 'Применить', zh: '应用' },
  'Remove': { es: 'Quitar', ru: 'Убрать', zh: '移除' },
  'Toggle Markdown Source': { es: 'Alternar código Markdown', ru: 'Переключить код Markdown', zh: '切换 Markdown 源码' },
  'Table tools': { es: 'Herramientas de tabla', ru: 'Инструменты таблицы', zh: '表格工具' },
  'Write or paste Markdown, rich text, or images (⌘V)...': {
    es: 'Escribe o pega Markdown, texto con formato o imágenes (⌘V)...',
    ru: 'Пишите или вставляйте Markdown, форматированный текст и фото (⌘V)...',
    zh: '输入或粘贴 Markdown、富文本或图片 (⌘V)...',
  },
  'Image unavailable': { es: 'Imagen no disponible', ru: 'Изображение недоступно', zh: '图片不可用' },
  'Loading image...': { es: 'Cargando imagen...', ru: 'Загрузка изображения...', zh: '正在加载图片...' },
  'Close preview': { es: 'Cerrar vista previa', ru: 'Закрыть предпросмотр', zh: '关闭预览' },
  // LaTeX / KaTeX Math Editor
  'Click to edit LaTeX formula': {
    es: 'Haz clic para editar la fórmula LaTeX',
    ru: 'Нажмите, чтобы изменить формулу LaTeX',
    zh: '点击编辑 LaTeX 公式',
  },
  'Inline Math (LaTeX)': {
    es: 'Fórmula en línea (LaTeX)',
    ru: 'Строчная формула (LaTeX)',
    zh: '行内公式 (LaTeX)',
  },
  'Display Math (LaTeX)': {
    es: 'Fórmula en bloque (LaTeX)',
    ru: 'Блочная формула (LaTeX)',
    zh: '块级公式 (LaTeX)',
  },
  'e.g. E = mc^2 or \\frac{a}{b}': {
    es: 'ej. E = mc^2 o \\frac{a}{b}',
    ru: 'напр. E = mc^2 или \\frac{a}{b}',
    zh: '例如 E = mc^2 或 \\frac{a}{b}',
  },
  'e.g. \\frac{\\$400}{216 \\text{ horas}} \\approx \\$1.85': {
    es: 'ej. \\frac{\\$400}{216 \\text{ horas}} \\approx \\$1.85',
    ru: 'напр. \\frac{\\$400}{216 \\text{ ч}} \\approx \\$1.85',
    zh: '例如 \\frac{\\$400}{216 \\text{ 小时}} \\approx \\$1.85',
  },
  'Edit formula': { es: 'Editar fórmula', ru: 'Изменить формулу', zh: '编辑公式' },
  'Formula inserted': { es: 'Fórmula insertada', ru: 'Формула вставлена', zh: '已插入公式' },
  'Insert Math Formula (Cmd+Shift+E)': {
    es: 'Insertar fórmula matemática (Cmd+Shift+E)',
    ru: 'Вставить формулу LaTeX (Cmd+Shift+E)',
    zh: '插入数学公式 (Cmd+Shift+E)',
  },
  'Math Formula (LaTeX)': {
    es: 'Fórmula matemática (LaTeX)',
    ru: 'Математическая формула (LaTeX)',
    zh: '数学公式 (LaTeX)',
  },
  'Inline': { es: 'En línea', ru: 'В строке', zh: '行内' },
  'Block': { es: 'Bloque', ru: 'Блок', zh: '块级' },
  'Live math preview': {
    es: 'Vista previa en vivo',
    ru: 'Предпросмотр формулы',
    zh: '实时公式预览',
  },
  'Insert Formula': { es: 'Insertar fórmula', ru: 'Вставить формулу', zh: '插入公式' },
} as const satisfies Record<string, PhraseTranslations>;

export type PhraseKey = keyof typeof PHRASEBOOK;

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

export function translatePhrase(
  language: LanguageCode,
  key: PhraseKey,
  vars?: Record<string, string | number>
): string {
  if (language === 'en') {
    return interpolate(key, vars);
  }
  const entry = PHRASEBOOK[key];
  const localized = entry ? entry[language] : key;
  return interpolate(localized, vars);
}

/**
 * Runtime translation for user-editable/seeded strings (e.g., default States,
 * Needs, Metrics, Life Areas, Folders, Categories). If the string matches a known
 * default entry in PHRASEBOOK, returns the localized version; otherwise returns
 * the user's original string untouched.
 */
export function translateDynamicText(language: LanguageCode, text?: string): string {
  if (!text) return '';
  if (language === 'en') return text;
  const entry = (PHRASEBOOK as Record<string, PhraseTranslations>)[text];
  return entry ? entry[language] : text;
}
