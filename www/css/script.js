// Ждем полной загрузки страницы
document.addEventListener('DOMContentLoaded', function() {
    
    // Получаем все элементы
    const amountBtns = document.querySelectorAll('.amount-btn');
    const customAmount = document.getElementById('custom-amount');
    const donateBtn = document.getElementById('donate-btn');
    const modal = document.getElementById('thankyou-modal');
    const modalMessage = document.getElementById('modal-message');
    const modalCloseBtn = document.querySelector('.modal-close-btn');
    
    // Элементы статистики
    const collectedElement = document.getElementById('collected-amount');
    const donorsCountElement = document.getElementById('donors-count');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const donationsList = document.getElementById('donations-list');
    
    // Проверка наличия элементов
    console.log('Кнопок найдено:', amountBtns.length);
    console.log('Кнопка donate:', donateBtn);
    
    // Переменные для хранения данных
    let totalCollected = 0;
    let donors = [];
    let selectedAmount = null;
    let goal = 100000;
    
    // Загрузка данных из localStorage
    function loadData() {
        const saved = localStorage.getItem('fundraiser_data');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                totalCollected = data.totalCollected || 0;
                donors = data.donors || [];
            } catch(e) {}
        }
        updateUI();
    }
    
    // Сохранение данных
    function saveData() {
        const data = {
            totalCollected: totalCollected,
            donors: donors
        };
        localStorage.setItem('fundraiser_data', JSON.stringify(data));
    }
    
    // Форматирование числа
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }
    
    // Получение времени
    function getTimeAgo(timestamp) {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return 'только что';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return minutes + ' мин. назад';
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return hours + ' ч. назад';
        const days = Math.floor(hours / 24);
        return days + ' дн. назад';
    }
    
    // Обновление интерфейса
    function updateUI() {
        // Обновляем сумму
        if (collectedElement) {
            collectedElement.textContent = formatNumber(totalCollected) + ' ₽';
        }
        
        // Обновляем количество донаторов
        if (donorsCountElement) {
            donorsCountElement.textContent = donors.length;
        }
        
        // Обновляем прогресс-бар
        const percentage = Math.min(100, Math.floor((totalCollected / goal) * 100));
        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }
        if (progressText) {
            progressText.textContent = percentage + '%';
        }
        
        // Обновляем список пожертвований
        updateDonationsList();
    }
    
    // Обновление списка
    function updateDonationsList() {
        if (!donationsList) return;
        
        donationsList.innerHTML = '';
        
        if (donors.length === 0) {
            donationsList.innerHTML = '<div class="donation-item"><span class="donation-name">🌟 Станьте первым!</span></div>';
            return;
        }
        
        // Показываем последние 10 пожертвований
        const recentDonors = donors.slice(0, 10);
        
        recentDonors.forEach(donation => {
            const item = document.createElement('div');
            item.className = 'donation-item';
            item.innerHTML = `
                <span class="donation-name">❤️ ${donation.name}</span>
                <span class="donation-amount">+${formatNumber(donation.amount)} ₽</span>
                <span class="donation-date">${getTimeAgo(donation.timestamp)}</span>
            `;
            donationsList.appendChild(item);
        });
    }
    
    // Добавление пожертвования
    function addDonation(amount, name) {
        totalCollected += amount;
        
        const donation = {
            name: name,
            amount: amount,
            timestamp: Date.now()
        };
        
        donors.unshift(donation);
        
        // Ограничиваем список
        if (donors.length > 50) {
            donors = donors.slice(0, 50);
        }
        
        saveData();
        updateUI();
    }
    
    // Показ модального окна
    function showModal(amount) {
        if (!modal || !modalMessage) return;
        
        const formattedAmount = formatNumber(amount);
        modalMessage.innerHTML = `За <strong>${formattedAmount} ₽</strong> мы ценим вашу заботу и любовь <span style="color: #ff6b9d; font-size: 20px;">❤️</span><br><br>Спасибо, что помогаете бездомным собакам!`;
        modal.style.display = 'flex';
        
        // Конфетти эффект
        createConfetti();
    }
    
    // Закрытие модального окна
    function closeModal() {
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    // Эффект конфетти
    function createConfetti() {
        const colors = ['#ff6b6b', '#ffb347', '#4ecdc4', '#DFECF2', '#ff6b9d'];
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 8px;
                height: 8px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -10px;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1001;
                animation: fall ${Math.random() * 2 + 2}s linear forwards;
            `;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 3000);
        }
    }
    
    // ==== НАСТРОЙКА КНОПОК ====
    
    // 1. Кнопки с фиксированными суммами
    if (amountBtns.length > 0) {
        amountBtns.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                // Убираем активный класс у всех
                amountBtns.forEach(function(b) {
                    b.classList.remove('active');
                });
                // Добавляем активный класс текущей
                this.classList.add('active');
                // Запоминаем сумму
                selectedAmount = parseInt(this.getAttribute('data-amount'));
                // Очищаем поле ввода
                if (customAmount) {
                    customAmount.value = '';
                }
                console.log('Выбрана сумма:', selectedAmount);
            });
        });
    }
    
    // 2. Поле ввода своей суммы
    if (customAmount) {
        customAmount.addEventListener('input', function() {
            // Убираем активный класс с кнопок
            amountBtns.forEach(function(b) {
                b.classList.remove('active');
            });
            selectedAmount = null;
        });
    }
    
    // 3. Кнопка "Помочь сейчас"
    if (donateBtn) {
        donateBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            let amount = selectedAmount;
            
            // Если не выбрана кнопка, берем из поля ввода
            if (!amount) {
                const inputValue = parseInt(customAmount.value);
                if (!isNaN(inputValue) && inputValue > 0) {
                    amount = inputValue;
                }
            }
            
            // Проверка суммы
            if (!amount || amount < 10) {
                alert('Пожалуйста, выберите или введите сумму от 10 рублей');
                return;
            }
            
            // Генерация случайного имени
            const names = ['Анна', 'Дмитрий', 'Елена', 'Максим', 'Ольга', 'Сергей', 'Татьяна', 'Алексей', 'Мария', 'Иван', 'Екатерина', 'Владимир'];
            const randomName = names[Math.floor(Math.random() * names.length)];
            
            // Добавляем пожертвование
            addDonation(amount, randomName);
            
            // Показываем модальное окно
            showModal(amount);
            
            // Сброс формы
            amountBtns.forEach(function(b) {
                b.classList.remove('active');
            });
            if (customAmount) {
                customAmount.value = '';
            }
            selectedAmount = null;
            
            console.log('Пожертвование на сумму:', amount, 'от', randomName);
        });
    }
    
    // 4. Закрытие модального окна
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', function(e) {
            e.preventDefault();
            closeModal();
        });
    }
    
    // Закрытие по клику вне окна
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
    
    // Закрытие по ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeModal();
        }
    });
    
    // Загружаем сохраненные данные
    loadData();
    
    // Добавляем стиль для анимации конфетти, если его нет
    if (!document.querySelector('#confetti-style')) {
        const style = document.createElement('style');
        style.id = 'confetti-style';
        style.textContent = `
            @keyframes fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    console.log('Скрипт загружен! Все кнопки активны.');
});


