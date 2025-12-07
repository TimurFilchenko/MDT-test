// MDT Editor System - Основной скрипт
class MDTEditor {
    constructor() {
        this.currentFile = null;
        this.files = new Map(); // Хранит файлы в формате: путь/имя -> {type, content, metadata}
        this.metadata = {
            name: "Новый мод",
            version: "1.0.0",
            author: "Аноним",
            game: "minecraft",
            description: "Описание мода"
        };
        
        this.unsavedChanges = false;
        this.currentTab = 'metadata';
        
        this.init();
    }
    
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadDefaultFiles();
        this.updateUI();
        this.updateFileTree();
        this.setStatus('Редактор MDT загружен', 'success');
    }
    
    cacheElements() {
        // Основные элементы
        this.elements = {
            newFileBtn: document.getElementById('new-file'),
            loadFileBtn: document.getElementById('load-btn'),
            loadFileInput: document.getElementById('load-file'),
            saveFileBtn: document.getElementById('save-file'),
            exportMdtBtn: document.getElementById('export-mdt'),
            currentFilename: document.getElementById('current-filename'),
            fileStatus: document.getElementById('file-status'),
            
            // Метаданные
            modName: document.getElementById('mod-name'),
            modVersion: document.getElementById('mod-version'),
            modAuthor: document.getElementById('mod-author'),
            modGame: document.getElementById('mod-game'),
            modDescription: document.getElementById('mod-description'),
            
            // Файловое дерево
            fileTree: document.getElementById('file-tree'),
            addFileBtn: document.getElementById('add-file'),
            addFolderBtn: document.getElementById('add-folder'),
            
            // Редактор
            editorTabs: document.getElementById('editor-tabs'),
            editorContent: document.getElementById('editor-content'),
            filePreview: document.getElementById('file-preview'),
            
            // Статус
            currentFileType: document.getElementById('current-file-type'),
            currentFileSize: document.getElementById('current-file-size'),
            currentFileModified: document.getElementById('current-file-modified'),
            fileSize: document.getElementById('file-size'),
            fileCount: document.getElementById('file-count'),
            statusMessage: document.getElementById('status-message'),
            loader: document.getElementById('loader'),
            
            // Модальные окна
            addFileModal: document.getElementById('add-file-modal'),
            imageUploadModal: document.getElementById('image-upload-modal'),
            imageDropZone: document.getElementById('image-drop-zone'),
            imageUploadInput: document.getElementById('image-upload-input'),
            imageFilename: document.getElementById('image-filename'),
            imagePreviewContainer: document.getElementById('image-preview-container'),
            cancelImageBtn: document.getElementById('cancel-image'),
            confirmImageBtn: document.getElementById('confirm-image')
        };
    }
    
    bindEvents() {
        // Кнопки управления файлами
        this.elements.newFileBtn.addEventListener('click', () => this.newFile());
        this.elements.loadFileBtn.addEventListener('click', () => this.elements.loadFileInput.click());
        this.elements.loadFileInput.addEventListener('change', (e) => this.loadMDTFile(e.target.files[0]));
        this.elements.saveFileBtn.addEventListener('click', () => this.saveMDTFile());
        this.elements.exportMdtBtn.addEventListener('click', () => this.exportMDTFile());
        
        // Метаданные
        this.elements.modName.addEventListener('input', () => this.updateMetadata());
        this.elements.modVersion.addEventListener('input', () => this.updateMetadata());
        this.elements.modAuthor.addEventListener('input', () => this.updateMetadata());
        this.elements.modGame.addEventListener('change', () => this.updateMetadata());
        this.elements.modDescription.addEventListener('input', () => this.updateMetadata());
        
        // Управление файлами
        this.elements.addFileBtn.addEventListener('click', () => this.showAddFileModal());
        this.elements.addFolderBtn.addEventListener('click', () => this.addFolder());
        
        // Модальные окна
        const modalCloses = document.querySelectorAll('.modal-close');
        modalCloses.forEach(close => {
            close.addEventListener('click', () => {
                this.hideAllModals();
            });
        });
        
        document.getElementById('cancel-add').addEventListener('click', () => this.hideAllModals());
        document.getElementById('confirm-add').addEventListener('click', () => this.handleAddFile());
        
        // Выбор типа файла
        const fileTypeOptions = document.querySelectorAll('.file-type-option');
        fileTypeOptions.forEach(option => {
            option.addEventListener('click', () => {
                fileTypeOptions.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                this.selectedFileType = option.dataset.type;
                this.updateFileNamePlaceholder();
            });
        });
        
        // Загрузка изображений
        this.elements.imageDropZone.addEventListener('click', () => this.elements.imageUploadInput.click());
        this.elements.imageUploadInput.addEventListener('change', (e) => this.handleImageSelect(e));
        this.elements.cancelImageBtn.addEventListener('click', () => this.hideAllModals());
        this.elements.confirmImageBtn.addEventListener('click', () => this.confirmImageUpload());
        
        // Перетаскивание файлов
        this.setupDragAndDrop();
        
        // Обработка кликов вне модальных окон
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideAllModals();
            }
        });
    }
    
    loadDefaultFiles() {
        // Добавляем несколько файлов по умолчанию для демонстрации
        this.addFile('main.lua', 'lua', `-- Основной скрипт мода
print("Мод загружен!")

function init()
    print("Инициализация мода...")
    -- Ваш код здесь
end

function update(deltaTime)
    -- Обновление каждый кадр
end

function onPlayerJoin(player)
    print("Игрок " .. player.name .. " присоединился")
end

-- Запуск
init()`);
        
        this.addFile('config.json', 'json', `{
  "mod": {
    "name": "Мой мод",
    "version": "1.0.0",
    "author": "Вы"
  },
  "settings": {
    "enableFeature": true,
    "maxItems": 100,
    "difficulty": "normal"
  },
  "items": [
    {
      "id": "custom_sword",
      "name": "Особый меч",
      "damage": 15
    },
    {
      "id": "magic_potion",
      "name": "Магическое зелье",
      "effect": "strength"
    }
  ]
}`);
        
        this.addFile('texture.png', 'image', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        
        this.addFile('utils.py', 'python', `# Вспомогательные функции для мода
import math
import random

def calculate_damage(base_damage, strength):
    """Рассчитывает урон с учетом силы"""
    return base_damage * (1 + strength / 100)

def spawn_item(item_id, x, y, z):
    """Создает предмет в указанных координатах"""
    print(f"Создание предмета {item_id} на позиции ({x}, {y}, {z})")
    # Реализация создания предмета
    return True

def get_random_loot():
    """Возвращает случайную добычу из таблицы лута"""
    loot_table = [
        "gold_coin",
        "health_potion", 
        "mana_potion",
        "magic_scroll"
    ]
    return random.choice(loot_table)

# Пример использования
if __name__ == "__main__":
    damage = calculate_damage(10, 50)
    print(f"Урон: {damage}")`);
    }
    
    updateMetadata() {
        this.metadata = {
            name: this.elements.modName.value || "Новый мод",
            version: this.elements.modVersion.value || "1.0.0",
            author: this.elements.modAuthor.value || "Аноним",
            game: this.elements.modGame.value || "minecraft",
            description: this.elements.modDescription.value || "Описание мода"
        };
        
        this.setUnsavedChanges(true);
        this.updateUI();
    }
    
    updateUI() {
        // Обновляем метаданные в UI
        this.elements.modName.value = this.metadata.name;
        this.elements.modVersion.value = this.metadata.version;
        this.elements.modAuthor.value = this.metadata.author;
        this.elements.modGame.value = this.metadata.game;
        this.elements.modDescription.value = this.metadata.description;
        
        // Обновляем имя файла
        this.elements.currentFilename.textContent = `${this.metadata.name}.mdt`;
        
        // Обновляем статус
        this.elements.fileStatus.textContent = this.unsavedChanges ? "не сохранен" : "сохранен";
        this.elements.fileStatus.className = this.unsavedChanges ? "status-unsaved" : "status-saved";
        
        // Обновляем информацию о файлах
        this.elements.fileCount.textContent = this.files.size;
        
        // Рассчитываем общий размер
        let totalSize = 0;
        for (const file of this.files.values()) {
            if (typeof file.content === 'string') {
                totalSize += new Blob([file.content]).size;
            } else if (file.content instanceof ArrayBuffer) {
                totalSize += file.content.byteLength;
            }
        }
        
        this.elements.fileSize.textContent = this.formatFileSize(totalSize);
    }
    
    updateFileTree() {
        const fileTree = this.elements.fileTree;
        fileTree.innerHTML = '';
        
        // Создаем структуру папок
        const folderStructure = {};
        
        // Добавляем корневой элемент для метаданных
        const metadataItem = document.createElement('li');
        metadataItem.className = 'file active';
        metadataItem.dataset.path = 'metadata';
        metadataItem.innerHTML = `<i class="fas fa-info-circle"></i> Метаданные`;
        metadataItem.addEventListener('click', () => this.openFile('metadata'));
        fileTree.appendChild(metadataItem);
        
        // Добавляем файлы
        for (const [path, file] of this.files) {
            const pathParts = path.split('/');
            const filename = pathParts.pop();
            let currentLevel = folderStructure;
            
            // Создаем структуру папок
            for (const part of pathParts) {
                if (!currentLevel[part]) {
                    currentLevel[part] = { type: 'folder', children: {} };
                }
                currentLevel = currentLevel[part].children;
            }
            
            // Добавляем файл
            currentLevel[filename] = { type: 'file', data: file };
        }
        
        // Рекурсивно рендерим дерево
        this.renderFolderStructure(folderStructure, fileTree);
    }
    
    renderFolderStructure(structure, parentElement, path = '') {
        for (const [name, item] of Object.entries(structure)) {
            const fullPath = path ? `${path}/${name}` : name;
            
            if (item.type === 'folder') {
                const folderItem = document.createElement('li');
                folderItem.className = 'folder';
                folderItem.innerHTML = `
                    <i class="fas fa-folder"></i> ${name}
                    <span style="margin-left: auto; font-size: 0.8rem; color: #777;">${Object.keys(item.children).length}</span>
                `;
                
                const childList = document.createElement('ul');
                folderItem.appendChild(childList);
                parentElement.appendChild(folderItem);
                
                // Рекурсивно рендерим содержимое папки
                this.renderFolderStructure(item.children, childList, fullPath);
            } else if (item.type === 'file') {
                const fileItem = document.createElement('li');
                fileItem.className = 'file';
                fileItem.dataset.path = fullPath;
                
                // Выбираем иконку в зависимости от типа файла
                let icon = 'fa-file';
                if (item.data.type === 'lua') icon = 'fab fa-lua';
                else if (item.data.type === 'json') icon = 'fas fa-code';
                else if (item.data.type === 'python') icon = 'fab fa-python';
                else if (item.data.type === 'image') icon = 'fas fa-image';
                else if (item.data.type === 'text') icon = 'fas fa-file-alt';
                
                fileItem.innerHTML = `<i class="${icon}"></i> ${name}`;
                fileItem.addEventListener('click', () => this.openFile(fullPath));
                
                parentElement.appendChild(fileItem);
            }
        }
    }
    
    addFile(path, type, content) {
        this.files.set(path, {
            type: type,
            content: content,
            modified: new Date().toISOString()
        });
        
        this.setUnsavedChanges(true);
        this.updateFileTree();
        this.updateUI();
    }
    
    addFolder() {
        const folderName = prompt('Введите имя папки:');
        if (folderName && folderName.trim()) {
            // В нашей реализации папки - это просто префиксы в пути
            // Фактически они не создаются как отдельные объекты
            this.setStatus(`Папка "${folderName}" будет создана при добавлении файлов`, 'info');
        }
    }
    
    openFile(path) {
        this.currentFile = path;
        
        // Обновляем активный элемент в дереве файлов
        document.querySelectorAll('#file-tree li').forEach(li => {
            li.classList.remove('active');
            if (li.dataset.path === path) {
                li.classList.add('active');
            }
        });
        
        // Если это метаданные
        if (path === 'metadata') {
            this.showMetadataEditor();
            return;
        }
        
        const file = this.files.get(path);
        if (!file) return;
        
        // Обновляем информацию о файле
        this.elements.currentFileType.textContent = this.getFileTypeName(file.type);
        this.elements.currentFileSize.textContent = this.formatFileSize(
            typeof file.content === 'string' ? 
            new Blob([file.content]).size : 
            file.content.byteLength
        );
        this.elements.currentFileModified.textContent = new Date(file.modified).toLocaleString();
        
        // Показываем соответствующий редактор
        if (file.type === 'image') {
            this.showImageEditor(path, file);
        } else {
            this.showCodeEditor(path, file);
        }
        
        // Добавляем или активируем вкладку
        this.addTab(path, file.type);
    }
    
    showMetadataEditor() {
        this.elements.editorContent.innerHTML = `
            <div class="metadata-editor">
                <h3><i class="fas fa-info-circle"></i> Редактирование метаданных мода</h3>
                <p>Используйте поля в боковой панели для редактирования метаданных мода.</p>
                
                <div class="metadata-preview">
                    <h4>Предпросмотр информации о моде:</h4>
                    <div class="preview-card">
                        <div class="preview-header">
                            <h5>${this.metadata.name}</h5>
                            <span class="version">v${this.metadata.version}</span>
                        </div>
                        <div class="preview-body">
                            <p><strong>Автор:</strong> ${this.metadata.author}</p>
                            <p><strong>Для игры:</strong> ${this.getGameName(this.metadata.game)}</p>
                            <p><strong>Описание:</strong> ${this.metadata.description}</p>
                        </div>
                        <div class="preview-footer">
                            <span class="file-count"><i class="fas fa-file"></i> ${this.files.size} файлов</span>
                        </div>
                    </div>
                </div>
                
                <div class="advanced-metadata">
                    <h4>Дополнительные настройки:</h4>
                    <div class="form-group">
                        <label for="dependencies">Зависимости (через запятую):</label>
                        <input type="text" id="dependencies" placeholder="мод1, мод2, библиотека">
                    </div>
                    <div class="form-group">
                        <label for="compatibility">Совместимость:</label>
                        <input type="text" id="compatibility" placeholder="1.16+, 1.17+">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="auto-update"> Поддержка автоматического обновления
                        </label>
                    </div>
                </div>
            </div>
        `;
        
        this.elements.filePreview.innerHTML = '';
        this.currentTab = 'metadata';
        this.updateActiveTab();
    }
    
    showCodeEditor(path, file) {
        const fileExt = path.split('.').pop();
        let mode = 'text';
        
        if (fileExt === 'lua') mode = 'lua';
        else if (fileExt === 'json') mode = 'json';
        else if (fileExt === 'py') mode = 'python';
        
        this.elements.editorContent.innerHTML = `
            <div class="code-editor">
                <textarea id="code-textarea" placeholder="Введите код здесь...">${this.escapeHtml(file.content)}</textarea>
            </div>
        `;
        
        this.elements.filePreview.innerHTML = '';
        
        // Настраиваем обработчик изменений
        const textarea = document.getElementById('code-textarea');
        textarea.addEventListener('input', () => {
            this.updateFileContent(path, textarea.value);
        });
        
        // Добавляем подсветку синтаксиса для JSON
        if (mode === 'json') {
            try {
                const formatted = JSON.stringify(JSON.parse(file.content), null, 2);
                textarea.value = formatted;
            } catch (e) {
                // Оставляем как есть, если JSON некорректный
            }
        }
    }
    
    showImageEditor(path, file) {
        this.elements.editorContent.innerHTML = `
            <div class="image-editor">
                <h3><i class="fas fa-image"></i> Управление изображением</h3>
                <p>Файл: <strong>${path}</strong></p>
                <p>Используйте кнопки ниже для управления изображением.</p>
                
                <div class="image-actions">
                    <button class="btn" id="replace-image">
                        <i class="fas fa-sync"></i> Заменить изображение
                    </button>
                    <button class="btn" id="export-image">
                        <i class="fas fa-download"></i> Экспортировать изображение
                    </button>
                    <button class="btn btn-danger" id="remove-image">
                        <i class="fas fa-trash"></i> Удалить изображение
                    </button>
                </div>
                
                <div class="image-info">
                    <h4>Информация об изображении:</h4>
                    <p>Изображение загружено как часть мода. Оно будет включено в файл .mdt и может использоваться в моде как текстура, иконка или другой графический ресурс.</p>
                    <p><strong>Важно:</strong> Поддерживаются форматы PNG, JPG, GIF. Для текстур рекомендуется использовать PNG с прозрачностью.</p>
                </div>
            </div>
        `;
        
        // Показываем превью изображения
        this.elements.filePreview.innerHTML = `<img src="${file.content}" alt="Превью">`;
        
        // Настраиваем обработчики кнопок
        document.getElementById('replace-image').addEventListener('click', () => {
            this.showImageUploadModal(path);
        });
        
        document.getElementById('export-image').addEventListener('click', () => {
            this.exportImage(path, file);
        });
        
        document.getElementById('remove-image').addEventListener('click', () => {
            if (confirm('Удалить это изображение из мода?')) {
                this.files.delete(path);
                this.updateFileTree();
                this.showMetadataEditor();
                this.setStatus(`Изображение "${path}" удалено`, 'info');
            }
        });
    }
    
    addTab(path, type) {
        // Удаляем активный класс со всех вкладок
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Проверяем, существует ли уже вкладка
        let existingTab = null;
        document.querySelectorAll('.tab').forEach(tab => {
            if (tab.dataset.file === path) {
                existingTab = tab;
            }
        });
        
        if (existingTab) {
            existingTab.classList.add('active');
            return;
        }
        
        // Создаем новую вкладку
        const tab = document.createElement('div');
        tab.className = 'tab active';
        tab.dataset.file = path;
        
        // Выбираем иконку в зависимости от типа файла
        let icon = 'fa-file';
        if (type === 'lua') icon = 'fab fa-lua';
        else if (type === 'json') icon = 'fas fa-code';
        else if (type === 'python') icon = 'fab fa-python';
        else if (type === 'image') icon = 'fas fa-image';
        else if (type === 'text') icon = 'fas fa-file-alt';
        
        const filename = path.split('/').pop();
        tab.innerHTML = `
            <i class="${icon}"></i> ${filename}
            <span class="close-tab">&times;</span>
        `;
        
        // Добавляем обработчики
        tab.addEventListener('click', (e) => {
            if (!e.target.classList.contains('close-tab')) {
                this.openFile(path);
            }
        });
        
        const closeBtn = tab.querySelector('.close-tab');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(path);
        });
        
        // Вставляем перед последней вкладкой (которая всегда "Метаданные")
        const tabsContainer = this.elements.editorTabs;
        const metadataTab = tabsContainer.querySelector('.tab[data-file="metadata"]');
        tabsContainer.insertBefore(tab, metadataTab);
    }
    
    closeTab(path) {
        const tab = document.querySelector(`.tab[data-file="${path}"]`);
        if (tab) {
            tab.remove();
        }
        
        // Если закрыли текущий файл, открываем метаданные
        if (this.currentFile === path) {
            this.openFile('metadata');
        }
    }
    
    updateActiveTab() {
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.file === this.currentTab) {
                tab.classList.add('active');
            }
        });
    }
    
    updateFileContent(path, content) {
        const file = this.files.get(path);
        if (file) {
            file.content = content;
            file.modified = new Date().toISOString();
            this.setUnsavedChanges(true);
            this.updateUI();
        }
    }
    
    showAddFileModal() {
        this.hideAllModals();
        this.selectedFileType = 'lua'; // Тип по умолчанию
        
        // Сбрасываем форму
        document.querySelectorAll('.file-type-option').forEach(opt => {
            opt.classList.remove('selected');
            if (opt.dataset.type === this.selectedFileType) {
                opt.classList.add('selected');
            }
        });
        
        document.getElementById('new-file-name').value = '';
        document.getElementById('new-file-path').value = '';
        this.updateFileNamePlaceholder();
        
        this.elements.addFileModal.classList.add('active');
    }
    
    updateFileNamePlaceholder() {
        const nameInput = document.getElementById('new-file-name');
        
        switch (this.selectedFileType) {
            case 'lua':
                nameInput.placeholder = 'main.lua';
                break;
            case 'json':
                nameInput.placeholder = 'config.json';
                break;
            case 'python':
                nameInput.placeholder = 'script.py';
                break;
            case 'image':
                nameInput.placeholder = 'texture.png';
                break;
            case 'text':
                nameInput.placeholder = 'readme.txt';
                break;
        }
    }
    
    handleAddFile() {
        const fileName = document.getElementById('new-file-name').value.trim();
        const filePath = document.getElementById('new-file-path').value.trim();
        
        if (!fileName) {
            alert('Введите имя файла!');
            return;
        }
        
        // Проверяем расширение
        const fileExt = fileName.split('.').pop();
        let type = this.selectedFileType;
        
        // Автоматически определяем тип по расширению
        if (fileExt === 'lua') type = 'lua';
        else if (fileExt === 'json') type = 'json';
        else if (fileExt === 'py') type = 'python';
        else if (['png', 'jpg', 'jpeg', 'gif', 'bmp'].includes(fileExt)) type = 'image';
        
        const fullPath = filePath ? `${filePath}/${fileName}` : fileName;
        
        // Проверяем, не существует ли уже файл с таким именем
        if (this.files.has(fullPath)) {
            alert('Файл с таким именем уже существует!');
            return;
        }
        
        let defaultContent = '';
        
        // Генерируем содержимое по умолчанию в зависимости от типа
        switch (type) {
            case 'lua':
                defaultContent = `-- ${fileName}\n-- Скрипт для мода "${this.metadata.name}"\n\nprint("Мод ${this.metadata.name} загружен!")\n\nfunction init()\n    -- Инициализация\nend\n\nfunction update()\n    -- Обновление каждый кадр\nend`;
                break;
            case 'json':
                defaultContent = `{\n  "file": "${fileName}",\n  "mod": "${this.metadata.name}",\n  "version": "${this.metadata.version}"\n}`;
                break;
            case 'python':
                defaultContent = `# ${fileName}\n# Скрипт для мода "${this.metadata.name}"\n\nimport sys\n\ndef main():\n    print("Мод ${this.metadata.name} запущен")\n    # Ваш код здесь\n\nif __name__ == "__main__":\n    main()`;
                break;
            case 'text':
                defaultContent = `Файл: ${fileName}\nМод: ${this.metadata.name}\nВерсия: ${this.metadata.version}\nАвтор: ${this.metadata.author}\n\nОписание файла:`;
                break;
            case 'image':
                // Для изображений показываем модальное окно загрузки
                this.hideAllModals();
                this.showImageUploadModal(fullPath);
                return;
        }
        
        this.addFile(fullPath, type, defaultContent);
        this.openFile(fullPath);
        this.hideAllModals();
        this.setStatus(`Файл "${fileName}" создан`, 'success');
    }
    
    showImageUploadModal(defaultPath = '') {
        this.hideAllModals();
        
        // Сбрасываем форму
        this.elements.imageFilename.value = defaultPath || 'texture.png';
        this.elements.imagePreviewContainer.innerHTML = '';
        this.selectedImage = null;
        
        this.elements.imageUploadModal.classList.add('active');
    }
    
    handleImageSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Проверяем, что это изображение
        if (!file.type.startsWith('image/')) {
            alert('Пожалуйста, выберите файл изображения!');
            return;
        }
        
        // Устанавливаем имя файла
        const filename = this.elements.imageFilename.value || file.name;
        this.elements.imageFilename.value = filename;
        
        // Показываем превью
        const reader = new FileReader();
        reader.onload = (e) => {
            this.selectedImage = {
                name: filename,
                data: e.target.result,
                file: file
            };
            
            this.elements.imagePreviewContainer.innerHTML = `
                <img src="${e.target.result}" alt="Превью">
                <p>${file.name} (${this.formatFileSize(file.size)})</p>
            `;
        };
        reader.readAsDataURL(file);
    }
    
    confirmImageUpload() {
        if (!this.selectedImage) {
            alert('Сначала выберите изображение!');
            return;
        }
        
        const filename = this.elements.imageFilename.value.trim();
        if (!filename) {
            alert('Введите имя файла!');
            return;
        }
        
        // Определяем тип по расширению
        const fileExt = filename.split('.').pop();
        const type = 'image';
        
        this.addFile(filename, type, this.selectedImage.data);
        this.openFile(filename);
        this.hideAllModals();
        this.setStatus(`Изображение "${filename}" загружено`, 'success');
    }
    
    exportImage(path, file) {
        if (!file || file.type !== 'image') return;
        
        // Создаем ссылку для скачивания
        const link = document.createElement('a');
        link.href = file.content;
        link.download = path.split('/').pop();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.setStatus(`Изображение "${path}" экспортировано`, 'success');
    }
    
    newFile() {
        if (this.unsavedChanges && !confirm('У вас есть несохраненные изменения. Создать новый файл?')) {
            return;
        }
        
        // Сбрасываем состояние
        this.files.clear();
        this.metadata = {
            name: "Новый мод",
            version: "1.0.0",
            author: "Аноним",
            game: "minecraft",
            description: "Описание мода"
        };
        
        this.currentFile = null;
        this.unsavedChanges = false;
        
        // Очищаем вкладки (кроме метаданных)
        document.querySelectorAll('.tab').forEach(tab => {
            if (tab.dataset.file !== 'metadata') {
                tab.remove();
            }
        });
        
        this.loadDefaultFiles();
        this.updateUI();
        this.updateFileTree();
        this.showMetadataEditor();
        
        this.setStatus('Создан новый файл .mdt', 'success');
    }
    
    async loadMDTFile(file) {
        if (!file) return;
        
        if (!file.name.endsWith('.mdt')) {
            alert('Пожалуйста, выберите файл с расширением .mdt');
            return;
        }
        
        this.showLoader(true);
        this.setStatus('Загрузка файла...', 'info');
        
        try {
            const text = await file.text();
            
            // Парсим MDT файл (упрощенная версия)
            // В реальной реализации нужно использовать более сложный парсинг
            const mdtData = JSON.parse(text);
            
            // Загружаем метаданные
            this.metadata = mdtData.metadata || this.metadata;
            
            // Загружаем файлы
            this.files.clear();
            for (const [path, fileData] of Object.entries(mdtData.files || {})) {
                this.files.set(path, fileData);
            }
            
            // Обновляем UI
            this.updateUI();
            this.updateFileTree();
            this.showMetadataEditor();
            
            // Обновляем имя файла
            this.elements.currentFilename.textContent = file.name;
            
            this.setUnsavedChanges(false);
            this.setStatus(`Файл "${file.name}" успешно загружен`, 'success');
        } catch (error) {
            console.error('Ошибка загрузки файла:', error);
            alert('Ошибка при загрузке файла .mdt. Возможно, файл поврежден или имеет неверный формат.');
            this.setStatus('Ошибка загрузки файла', 'error');
        } finally {
            this.showLoader(false);
        }
    }
    
    saveMDTFile() {
        // Создаем объект с данными MDT
        const mdtData = {
            format: 'MDTv1',
            metadata: this.metadata,
            files: Object.fromEntries(this.files),
            created: new Date().toISOString(),
            version: '1.0'
        };
        
        // Конвертируем в JSON
        const jsonData = JSON.stringify(mdtData, null, 2);
        
        // Создаем Blob и ссылку для скачивания
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.download = `${this.metadata.name}.mdt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Освобождаем память
        setTimeout(() => URL.revokeObjectURL(url), 100);
        
        this.setUnsavedChanges(false);
        this.setStatus(`Файл "${this.metadata.name}.mdt" сохранен`, 'success');
    }
    
    exportMDTFile() {
        this.saveMDTFile();
    }
    
    setupDragAndDrop() {
        const dropZone = document.getElementById('image-drop-zone');
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '#6c63ff';
            dropZone.style.background = '#2d2d3d';
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.style.borderColor = '#444';
            dropZone.style.background = '';
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '#444';
            dropZone.style.background = '';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                const file = files[0];
                if (file.type.startsWith('image/')) {
                    // Симулируем выбор файла
                    const dataTransfer = new DataTransfer();
                    dataTransfer.items.add(file);
                    this.elements.imageUploadInput.files = dataTransfer.files;
                    
                    // Запускаем обработчик
                    this.handleImageSelect({ target: this.elements.imageUploadInput });
                } else {
                    alert('Пожалуйста, перетащите файл изображения!');
                }
            }
        });
    }
    
    // Вспомогательные методы
    setStatus(message, type = 'info') {
        this.elements.statusMessage.textContent = message;
        
        // Можно добавить разные цвета для разных типов сообщений
        switch (type) {
            case 'success':
                this.elements.statusMessage.style.color = '#4caf50';
                break;
            case 'error':
                this.elements.statusMessage.style.color = '#f44336';
                break;
            case 'warning':
                this.elements.statusMessage.style.color = '#ff9800';
                break;
            default:
                this.elements.statusMessage.style.color = '#aaa';
        }
        
        // Автоматически очищаем сообщение через 5 секунд
        if (type !== 'error') {
            setTimeout(() => {
                if (this.elements.statusMessage.textContent === message) {
                    this.elements.statusMessage.textContent = 'Готов к работе';
                    this.elements.statusMessage.style.color = '#aaa';
                }
            }, 5000);
        }
    }
    
    showLoader(show) {
        this.elements.loader.style.display = show ? 'block' : 'none';
    }
    
    setUnsavedChanges(hasChanges) {
        this.unsavedChanges = hasChanges;
        this.updateUI();
    }
    
    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Б';
        
        const k = 1024;
        const sizes = ['Б', 'КБ', 'МБ', 'ГБ'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    
    getFileTypeName(type) {
        const names = {
            'lua': 'Lua скрипт',
            'json': 'JSON файл',
            'python': 'Python скрипт',
            'image': 'Изображение',
            'text': 'Текстовый файл'
        };
        
        return names[type] || type;
    }
    
    getGameName(gameId) {
        const games = {
            'minecraft': 'Minecraft',
            'gta5': 'GTA V',
            'skyrim': 'Skyrim',
            'other': 'Другая игра'
        };
        
        return games[gameId] || gameId;
    }
}

// Инициализация редактора при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.mdtEditor = new MDTEditor();
    
    // Предупреждение при закрытии страницы с несохраненными изменениями
    window.addEventListener('beforeunload', (e) => {
        if (window.mdtEditor.unsavedChanges) {
            e.preventDefault();
            e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
        }
    });
});