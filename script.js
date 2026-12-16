let selectedCategory = "all";
let cartCount = 0;
let cartTotal = 0;
let cartItems = [];

let orders = JSON.parse(localStorage.getItem("shoporaOrders")) || [];


function updateCart() {

    cartCount = 0;
    cartTotal = 0;

    cartItems.forEach(function(item) {
        cartCount += item.quantity;
        cartTotal += item.price * item.quantity;
    });

    document.getElementById("cart-count").innerText = cartCount;
    document.getElementById("cart-total").innerText = cartTotal;

    showCart();
}

function addToCart(name, price) {

    let existing = cartItems.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cartItems.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    updateCart();

    alert(name + " added to cart!");
}

function changeQuantity(index, change) {

    cartItems[index].quantity += change;

    if (cartItems[index].quantity <= 0) {
        cartItems.splice(index, 1);
    }

    updateCart();
}

function removeFromCart(index) {

    cartItems.splice(index, 1);


    updateCart();
}

function showCart() {

    let output = "";

    if (cartItems.length === 0) {

        output = "Your cart is empty!";

    } else {

        cartItems.forEach(function(item, index) {

            output += `
                <div>
                    <p>${item.name} - ₹${item.price}</p>

                    <button onclick="changeQuantity(${index}, -1)">-</button>

                    ${item.quantity}

                    <button onclick="changeQuantity(${index}, 1)">+</button>

                    <button onclick="removeFromCart(${index})">
                        Remove
                    </button>
                </div>
            `;

        });

    }

    document.getElementById("cart-items").innerHTML = output;

    document.getElementById("cart-items").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}
function searchProducts() {

    let input = document.getElementById("searchInput").value.toLowerCase().trim();

    let products = document.querySelectorAll(".product-card");

    let found = 0;

    products.forEach(function(product) {

        let name = product.querySelector("h3").textContent.toLowerCase();

        let categoryMatch = selectedCategory === "all" ||
            (selectedCategory === "electronics" &&
            (name.includes("headphones") || name.includes("watch"))) ||
            (selectedCategory === "fashion" && name.includes("shoes")) ||
            (selectedCategory === "accessories" && name.includes("backpack"));

        let searchMatch = name.includes(input);

        if (categoryMatch && searchMatch) {
            product.style.display = "";
            found++;
        } else {
            product.style.display = "none";
        }

    });

    document.getElementById("result-count").innerText =
        found === 0 ? "No Products Found!" :
        found + (found === 1 ? " Product Found" : " Products Found");

    document.getElementById("no-results").textContent = "";

}
function clearSearch() {
    document.getElementById("searchInput").value = "";
    searchProducts();
}
function filterCategory(category) {
    selectedCategory = category;
    searchProducts();
}

function checkout() {

    if (cartItems.length === 0) {
        alert("Your cart is empty! Please add products.");
        return;
    }

    document.getElementById("checkout-section").style.display = "block";

    let summary = "";

    cartItems.forEach(function(item) {

        summary += `
            <p>
                ${item.name} -
                ₹${item.price} × ${item.quantity}
                = ₹${item.price * item.quantity}
            </p>
        `;

    });

    document.getElementById("order-summary-items").innerHTML = summary;

    document.getElementById("summary-total").innerText = cartTotal;


    document.getElementById("checkout-section").scrollIntoView({
        behavior: "smooth"
    });
}


document.getElementById("checkout-form").addEventListener("submit", async function(event) {

    event.preventDefault();

    let name = document.getElementById("customer-name").value;
    let phone = document.getElementById("customer-phone").value;
    let address = document.getElementById("customer-address").value;

    let orderNumber = Math.floor(Math.random() * 90000) + 10000;

    let newOrder = {
        id: orderNumber,
        name: name,
        phone: phone,
        address: address,
        items: cartItems.map(function(item) {
            return {
                name: item.name,
                price: item.price,
                quantity: item.quantity
            };
        }),
        total: cartTotal,
        date: new Date().toLocaleString()
    };
document.getElementById("checkout-form").addEventListener("submit", async function(event) {

    event.preventDefault();

    let name = document.getElementById("customer-name").value;
    let phone = document.getElementById("customer-phone").value;
    let address = document.getElementById("customer-address").value;

    let orderNumber = Math.floor(Math.random() * 90000) + 10000;

    let newOrder = {
        id: orderNumber,
        name: name,
        phone: phone,
        address: address,
        items: cartItems.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: cartTotal,
        date: new Date().toLocaleString()
    };

    try {
        // Save order in Firebase
        await db.collection("orders").add(newOrder);

        // Also save in browser
        orders.push(newOrder);
        localStorage.setItem("shoporaOrders", JSON.stringify(orders));

        showOrderHistory();

        alert(
            "Order Placed Successfully!\n\n" +
            "Order ID: " + orderNumber +
            "\nCustomer: " + name +
            "\nTotal Amount: ₹" + cartTotal
        );

        cartItems = [];
        updateCart();

        document.getElementById("checkout-form").reset();
        document.getElementById("checkout-section").style.display = "none";

    } catch (error) {
        console.error("Firebase Error:", error);
        alert("Order save failed: " + error.message);
    }

});


    try {

        // Save order to Firebase Firestore
        await db.collection("orders").add(newOrder);

        // Also save in localStorage
        orders.push(newOrder);

        localStorage.setItem(
            "shoporaOrders",
            JSON.stringify(orders)
        );

        showOrderHistory();

        alert(
            "Order Placed Successfully!\n\n" +
            "Order ID: " + orderNumber + "\n" +
            "Customer: " + name + "\n" +
            "Phone: " + phone + "\n" +
            "Total Amount: ₹" + cartTotal
        );

        cartItems = [];

        updateCart();

        document.getElementById("checkout-form").reset();

        document.getElementById("checkout-section").style.display = "none";

    } catch (error) {

        console.error("Firebase Order Error:", error);

        alert("Order could not be saved. Please try again.");

    }

});


function showOrderHistory() {

    let output = "";

    if (orders.length === 0) {
        output = "No Orders Yet!";
    } else {

        orders.forEach(function(order) {

            output += `
                <div>
                    <h3>Order ID: ${order.id}</h3>
                    <p>Customer: ${order.name}</p>
                    <p>Phone: ${order.phone}</p>
                    <p>Total: ₹${order.total}</p>
                    <p>Date: ${order.date}</p>
                    <button onclick="cancelOrder(${order.id})">
    Cancel Order
</button>
                    <hr>
                </div>
            `;

        });

    }

    document.getElementById("order-history-list").innerHTML = output;
}

showOrderHistory();


function cancelOrder(orderId) {

    let confirmCancel = confirm("Are you sure you want to cancel this order?");

    if (confirmCancel) {

        orders = orders.filter(function(order) {
            return order.id !== orderId;
        });

        localStorage.setItem("shoporaOrders", JSON.stringify(orders));

        showOrderHistory();

        alert("Order Cancelled Successfully!");
    }
}

document.addEventListener("DOMContentLoaded", function() {

    let contactForm = document.getElementById("contact-form");

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        alert("Thank you! Your message has been submitted successfully.");

        contactForm.reset();

    });

});


window.addEventListener("load", function() {

    setTimeout(function() {

        document.getElementById("loader").style.display = "none";

    }, 2000);

});


let wishlist = JSON.parse(localStorage.getItem("shoporaWishlist")) || [];

function addToWishlist(productName) {

    if (wishlist.includes(productName)) {
        alert("This product is already in your Wishlist!");
        return;
    }

    wishlist.push(productName);

    localStorage.setItem(
        "shoporaWishlist",
        JSON.stringify(wishlist)
    );

    alert(productName + " added to Wishlist! ❤️");
    displayWishlist();
}

function displayWishlist() {

    let output = "";

    if (wishlist.length === 0) {

        output = "Your Wishlist is Empty!";

    } else {

        wishlist.forEach(function(product, index) {

            output += `
                <div class="wishlist-item">
                    <p>❤️ ${product}</p>
                    <button onclick="addWishlistToCart('${product}')">
    Add to Cart
</button>

                    <button onclick="removeFromWishlist(${index})">
                        Remove
                    </button>
                </div>
            `;

        });

    }

    document.getElementById("wishlist-items").innerHTML = output;
}

function removeFromWishlist(index) {

    wishlist.splice(index, 1);

    localStorage.setItem(
        "shoporaWishlist",
        JSON.stringify(wishlist)
    );

    displayWishlist();
}
displayWishlist();

function addWishlistToCart(productName) {

    const productPrices = {
        "Headphones": 1499,
        "Smart Watch": 2499,
        "Sports Shoes": 1999,
        "Travel Backpack": 999
    };

    if (productPrices[productName] === undefined) {
        alert("Product not found!");
        return;
    }

    addToCart(productName, productPrices[productName]);

}


function showProductDetails(productName) {

    const products = {
        "Headphones": {
            price: 1499,
            description: "High quality headphones with clear sound."
        },

        "Smart Watch": {
            price: 2499,
            description: "Smart watch with fitness tracking features."
        },

        "Sports Shoes": {
            price: 1999,
            description: "Comfortable sports shoes for daily use."
        },

        "Travel Backpack": {
            price: 999,
            description: "Stylish backpack for travel and college."
        }
    };

    let product = products[productName];

    if (!product) return;

    document.getElementById("modal-product-name").innerText = productName;

    document.getElementById("modal-product-price").innerText =
        "Price: ₹" + product.price;

    document.getElementById("modal-product-description").innerText =
        product.description;

    document.getElementById("product-modal").style.display = "flex";
}

function closeProductDetails() {

    document.getElementById("product-modal").style.display = "none";

}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

let subscribers = JSON.parse(
    localStorage.getItem("shoporaSubscribers")
) || [];

function subscribeNewsletter() {

    let email = document.getElementById("newsletter-email").value.trim().toLowerCase();

    if (!document.getElementById("newsletter-email").checkValidity()) {
        alert("Please enter a valid email!");
        return;
    }

    if (subscribers.includes(email)) {
        alert("This email is already subscribed!");
        return;
    }

    subscribers.push(email);

    localStorage.setItem(
        "shoporaSubscribers",
        JSON.stringify(subscribers)
    );

    alert("Thank you for subscribing! ❤️");

    document.getElementById("newsletter-form").reset();
}



