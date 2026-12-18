
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. COMMON ELEMENTS
    // =====================================

    const $ = id => document.getElementById(id);

    function showModal(id) {
        $(id).classList.add("show");
    }

    function closeModal(id) {
        $(id).classList.remove("show");
    }

    function showSuccess(title, message) {
        $("successTitle").textContent = title;
        $("successText").textContent = message;
        showModal("successModal");
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function loadData(key, fallback) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            return saved === null ? fallback : saved;
        } catch {
            return fallback;
        }
    }

    // =====================================
    // 2. MOBILE NAVIGATION
    // =====================================

    $("menuToggle").addEventListener("click", function () {
        $("navLinks").classList.toggle("open");
    });

    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", function () {
            $("navLinks").classList.remove("open");
        });
    });

    $("offerOrder").addEventListener("click", function () {
        document.querySelector("#menu").scrollIntoView({
            behavior: "smooth"
        });
    });

    // =====================================
    // 3. FOOD CATEGORY FILTERS
    // =====================================

    const filterButtons = document.querySelectorAll(".filter-btn");
    const foodCards = document.querySelectorAll(".food-card");

    function filterFood(category) {
        let visibleCount = 0;

        foodCards.forEach(card => {
            const categories = card.dataset.category.split(" ");
            const show = category === "all" || categories.includes(category);

            card.style.display = show ? "" : "none";

            if (show) visibleCount++;
        });

        $("emptyMenu").hidden = visibleCount !== 0;

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === category
            );
        });

        document.querySelector("#menu").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", function () {
            filterFood(this.dataset.filter);
        });
    });

    document.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", function () {
            filterFood(this.dataset.filter);
        });
    });

    // =====================================
    // 4. SHOPPING CART
    // =====================================

    let cart = loadData("spiceGardenCart", []);

    function saveCart() {
        saveData("spiceGardenCart", cart);
        renderCart();
    }

    function addToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        saveCart();
        openCart();
    }

    document.querySelectorAll(".add-button").forEach(button => {
        button.addEventListener("click", function () {
            const name = this.dataset.name;
            const price = Number(this.dataset.price);

            if (!name || !Number.isFinite(price) || price <= 0) {
                alert("This food item has invalid details.");
                return;
            }

            addToCart(name, price);
        });
    });

    function getSubtotal() {
        return cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
    }

    function getDiscount(code) {
        if (code && code.trim().toUpperCase() === "WELCOME15") {
            return Math.round(getSubtotal() * 0.15);
        }
        return 0;
    }

    function renderCart() {
        const cartItems = $("cartItems");
        cartItems.innerHTML = "";

        let itemCount = 0;

        cart.forEach((item, index) => {
            itemCount += item.quantity;

            const row = document.createElement("div");
            row.className = "cart-item";

            const details = document.createElement("div");

            const name = document.createElement("h4");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = "₹" + item.price + " each";

            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.textContent = "−";
            minus.setAttribute("aria-label", "Decrease quantity");

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.setAttribute("aria-label", "Increase quantity");

            minus.addEventListener("click", () => changeQuantity(index, -1));
            plus.addEventListener("click", () => changeQuantity(index, 1));

            controls.append(minus, quantity, plus);
            details.append(name, price, controls);

            const side = document.createElement("div");

            const itemTotal = document.createElement("strong");
            itemTotal.textContent = "₹" + item.price * item.quantity;

            const remove = document.createElement("button");
            remove.className = "remove-item";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => removeItem(index));

            side.append(itemTotal, remove);
            row.append(details, side);
            cartItems.appendChild(row);
        });

        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        }

        $("cartCount").textContent = itemCount;
        $("cartSubtotal").textContent = "₹" + getSubtotal();
        $("cartDiscount").textContent = "₹0";
        $("cartTotal").textContent = "₹" + getSubtotal();

        $("checkoutOpen").disabled = cart.length === 0;
        $("checkoutOpen").style.opacity = cart.length === 0 ? "0.5" : "1";
    }

    function changeQuantity(index, amount) {
        if (!cart[index]) return;

        cart[index].quantity += amount;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        saveCart();
    }

    function removeItem(index) {
        cart.splice(index, 1);
        saveCart();
    }

    // =====================================
    // 5. OPEN AND CLOSE CART
    // =====================================

    function openCart() {
        $("cartPanel").classList.add("open");
        $("cartOverlay").classList.add("show");
    }

    function closeCart() {
        $("cartPanel").classList.remove("open");
        $("cartOverlay").classList.remove("show");
    }

    $("cartOpen").addEventListener("click", openCart);
    $("cartClose").addEventListener("click", closeCart);
    $("cartOverlay").addEventListener("click", closeCart);

    // =====================================
    // 6. LOGIN AND REGISTRATION DEMO
    // =====================================

    let currentUser = loadData("spiceGardenUser", null);
    let registerMode = false;

    function updateLoginButton() {
        $("loginOpen").textContent = currentUser
            ? "Hi, " + currentUser.name.split(" ")[0]
            : "Login";
    }

    $("loginOpen").addEventListener("click", function () {
        if (currentUser) {
            const logout = confirm(
                "You are logged in as " + currentUser.name +
                ". Do you want to log out?"
            );

            if (logout) {
                currentUser = null;
                localStorage.removeItem("spiceGardenUser");
                updateLoginButton();
            }
        } else {
            registerMode = false;
            updateAuthScreen();
            showModal("loginModal");
        }
    });

    function updateAuthScreen() {
        $("authTitle").textContent = registerMode ? "Create Account" : "Login";
        $("authSubmit").textContent = registerMode ? "Register" : "Login";

        $("registerNameWrap").hidden = !registerMode;

        $("registerName").required = registerMode;

        $("authSwitchText").textContent = registerMode
            ? "Already have an account?"
            : "New to Spice Garden?";

        $("authSwitch").textContent = registerMode
            ? "Login"
            : "Create an account";

        $("authMessage").textContent = "";
        $("authForm").reset();
    }

    $("authSwitch").addEventListener("click", function () {
        registerMode = !registerMode;
        updateAuthScreen();
    });

    $("authForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const email = $("authEmail").value.trim().toLowerCase();
        const password = $("authPassword").value;

        let users = loadData("spiceGardenAccounts", []);

        if (registerMode) {
            const name = $("registerName").value.trim();

            if (!name) {
                $("authMessage").textContent = "Please enter your name.";
                return;
            }

            const exists = users.some(user => user.email === email);

            if (exists) {
                $("authMessage").textContent =
                    "This email is already registered. Please login.";
                return;
            }

            users.push({
                name: name,
                email: email,
                password: password
            });

            saveData("spiceGardenAccounts", users);

            currentUser = {
                name: name,
                email: email
            };

        } else {
            const matchedUser = users.find(user =>
                user.email === email && user.password === password
            );

            if (!matchedUser) {
                $("authMessage").textContent =
                    "Incorrect email or password. Please try again.";
                return;
            }

            currentUser = {
                name: matchedUser.name,
                email: matchedUser.email
            };
        }

        saveData("spiceGardenUser", currentUser);
        updateLoginButton();
        closeModal("loginModal");

        showSuccess(
            "Welcome to Spice Garden!",
            "You are now logged in. Enjoy exploring our food menu."
        );
    });

    // =====================================
    // 7. RESERVATION FORM
    // =====================================

    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    $("reservationDate").min = localToday;

    $("reservationForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const reservation = {
            name: $("reservationName").value.trim(),
            phone: $("reservationPhone").value.trim(),
            date: $("reservationDate").value,
            time: $("reservationTime").value,
            guests: $("reservationGuests").value,
            note: $("reservationNote").value.trim()
        };

        if (reservation.date < localToday) {
            $("reservationMessage").textContent =
                "Please choose today or a future date.";
            return;
        }

        const reservations = loadData("spiceGardenReservations", []);
        reservations.push(reservation);
        saveData("spiceGardenReservations", reservations);

        this.reset();
        showSuccess(
            "Reservation Received!",
            "Thank you, " + reservation.name +
            ". Your table request has been saved in this demo."
        );
    });

    // =====================================
    // 8. CONTACT FORM
    // =====================================

    $("contactForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const message = {
            name: $("contactName").value.trim(),
            email: $("contactEmail").value.trim(),
            message: $("contactMessage").value.trim(),
            date: new Date().toISOString()
        };

        const messages = loadData("spiceGardenMessages", []);
        messages.push(message);
        saveData("spiceGardenMessages", messages);

        this.reset();

        $("contactFeedback").textContent =
            "Thank you! Your message has been saved in this demo.";
    });

    // =====================================
    // 9. CHECKOUT
    // =====================================

    $("checkoutOpen").addEventListener("click", function () {
        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        closeCart();

        $("checkoutSummary").textContent =
            "Items: " + cart.reduce((sum, item) => sum + item.quantity, 0) +
            " | Subtotal: ₹" + getSubtotal();

        $("checkoutName").value = currentUser ? currentUser.name : "";
        $("checkoutPhone").value = "";
        $("offerCode").value = "";
        $("checkoutMessage").textContent = "";

        showModal("checkoutModal");
    });

    $("offerCode").addEventListener("input", function () {
        const discount = getDiscount(this.value);

        $("checkoutSummary").textContent =
            "Subtotal: ₹" + getSubtotal() +
            " | Discount: ₹" + discount +
            " | Total: ₹" + (getSubtotal() - discount);
    });

    $("checkoutForm").addEventListener("submit", function (event) {
        event.preventDefault();

        if (cart.length === 0) {
            $("checkoutMessage").textContent = "Your cart is empty.";
            return;
        }

        const subtotal = getSubtotal();
        const discount = getDiscount($("offerCode").value);
        const total = subtotal - discount;

        const order = {
            orderNumber: "SG" + Date.now(),
            customer: $("checkoutName").value.trim(),
            phone: $("checkoutPhone").value.trim(),
            orderType: $("orderType").value,
            paymentMethod: $("paymentMethod").value,
            items: cart,
            subtotal: subtotal,
            discount: discount,
            total: total,
            date: new Date().toISOString()
        };

        const orders = loadData("spiceGardenOrders", []);
        orders.push(order);
        saveData("spiceGardenOrders", orders);

        cart = [];
        saveCart();

        closeModal("checkoutModal");

        showSuccess(
            "Demo Order Placed!",
            "Order number: " + order.orderNumber +
            ". Total: ₹" + total +
            ". This is a demonstration only; no payment was collected."
        );
    });

    // =====================================
    // 10. CLOSE MODALS
    // =====================================

    document.querySelectorAll("[data-close]").forEach(button => {
        button.addEventListener("click", function () {
            closeModal(this.dataset.close);
        });
    });

    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                modal.classList.remove("show");
            }
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal.show").forEach(modal => {
                modal.classList.remove("show");
            });

            closeCart();
        }
    });

    // =====================================
    // 11. INITIAL PAGE SETUP
    // =====================================

    renderCart();
    updateLoginButton();

});
