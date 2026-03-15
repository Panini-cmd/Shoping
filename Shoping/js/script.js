$(document).ready(function() {
    // Данные о товаре (для корзины)
    const product = {
        id: 1,
        title: 'Планшет Apple iPad Air',
        price: 499,
        image: 'img/img1.jpg' // можно динамически менять, но для простоты оставим первое
    };

    let cart = []; // массив товаров в корзине

    // Загрузка корзины из localStorage
    function loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        } else {
            cart = [];
        }
        updateCartIcon();
    }

    // Сохранение корзины в localStorage
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartIcon();
    }

    // Обновление счётчика на иконке корзины
    function updateCartIcon() {
        let totalQty = 0;
        cart.forEach(item => totalQty += item.quantity);
        $('#cartCount').text(totalQty);
    }

    // Отображение корзины в модальном окне
    function renderCartModal() {
        const $cartItems = $('#cartItems');
        $cartItems.empty();

        if (cart.length === 0) {
            $cartItems.html('<p>Корзина пуста</p>');
            $('#cartTotal').text('0');
            return;
        }

        let totalSum = 0;
        cart.forEach(item => {
            totalSum += item.price * item.quantity;
            const itemHtml = `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.title}">
                    <div class="cart-item-info">
                        <span class="cart-item-title">${item.title}</span>
                        <span class="cart-item-price">$${item.price}</span>
                        <div class="cart-item-qty">
                            <button class="cart-qty-minus" data-id="${item.id}">-</button>
                            <span class="cart-qty">${item.quantity}</span>
                            <button class="cart-qty-plus" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <button class="remove-item" data-id="${item.id}">Удалить</button>
                </div>
            `;
            $cartItems.append(itemHtml);
        });

        $('#cartTotal').text(totalSum.toFixed(2));

        // Обработчики для кнопок внутри корзины
        $('.cart-qty-plus').click(function() {
            const id = $(this).data('id');
            changeQuantity(id, 1);
        });

        $('.cart-qty-minus').click(function() {
            const id = $(this).data('id');
            changeQuantity(id, -1);
        });

        $('.remove-item').click(function() {
            const id = $(this).data('id');
            removeFromCart(id);
        });
    }

    // Изменение количества товара в корзине
    function changeQuantity(id, delta) {
        const item = cart.find(i => i.id == id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id != id);
            }
            saveCart();
            renderCartModal();
        }
    }

    // Удаление товара из корзины
    function removeFromCart(id) {
        cart = cart.filter(i => i.id != id);
        saveCart();
        renderCartModal();
    }

    // Добавление товара в корзину
    function addToCart(quantity) {
        const existing = cart.find(i => i.id === product.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                quantity: quantity
            });
        }
        saveCart();
    }

    // --- Переключение главного изображения при наведении на миниатюру ---
    $('.thumbnail').hover(
        function() {
            var largeSrc = $(this).data('large');
            $('#mainImg').attr('src', largeSrc);
        },
        function() {} // оставляем последнее выбранное изображение
    );

    // --- Управление количеством (кнопки + и -) ---
    var $qtyInput = $('.qty-input');

    $('.plus').click(function() {
        var currentValue = parseInt($qtyInput.val()) || 0;
        currentValue++;
        $qtyInput.val(currentValue);
    });

    $('.minus').click(function() {
        var currentValue = parseInt($qtyInput.val()) || 0;
        if (currentValue > 1) {
            currentValue--;
            $qtyInput.val(currentValue);
        }
    });

    // --- Обработка клика по кнопке "КУПИТЬ" ---
    $('.buy-btn').click(function() {
        var qty = parseInt($qtyInput.val()) || 0;
        if (qty < 1) qty = 1;
        qty = Math.floor(qty);

        // Добавляем в корзину
        addToCart(qty);

        // Показываем уведомление
        toastr.success('В корзину добавлено ' + qty + ' товаров');
    });

    // --- Работа с модальным окном корзины ---
    $('#cartIcon').click(function() {
        renderCartModal();
        $('#cartModal').show();
    });

    $('.close').click(function() {
        $('#cartModal').hide();
    });

    $(window).click(function(event) {
        if ($(event.target).is('#cartModal')) {
            $('#cartModal').hide();
        }
    });

    // --- Кнопка "Оформить заказ" (просто уведомление) ---
    $('#checkoutBtn').click(function() {
        if (cart.length > 0) {
            toastr.info('Функция оформления заказа в разработке');
        } else {
            toastr.warning('Корзина пуста');
        }
    });

    // --- Инициализация ---
    loadCart();
});