const BASE_URL = "https://your-backend-url.onrender.com";

// Register
function register() {
    let username = document.getElementById("regUser").value;
    let password = document.getElementById("regPass").value;

    if (!username || !password) {
        alert("All fields required");
        return;
    }

    fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => alert(data.message))
    .catch(() => alert("Server error"));
}

// Login
function login() {
    let username = document.getElementById("loginUser").value;
    let password = document.getElementById("loginPass").value;

    if (!username || !password) {
        alert("Enter credentials");
        return;
    }

    fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerText = data.message;
    })
    .catch(() => alert("Server error"));
}

// Add to Cart
function addToCart(product) {
    fetch(`${BASE_URL}/add-to-cart`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ product })
    })
    .then(res => res.json())
    .then(data => alert(data.message));
}

// Checkout
function checkout() {
    fetch(`${BASE_URL}/checkout`)
    .then(res => res.json())
    .then(data => alert(data.message));
}// buy@home - Complete E-commerce Application Frontend
// This file works with the backend API

const { useState, useEffect, createContext, useContext } = React;
const { createRoot } = ReactDOM;

const API_URL = window.location.origin;

// Toast notification utility
let toastTimeout;
function showToast(message, type = 'success') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    if (toastTimeout) clearTimeout(toastTimeout);
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    toastTimeout = setTimeout(() => toast.remove(), 3000);
}

// Auth Context
const AuthContext = createContext(null);

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
        setLoading(false);
    }, []);
    
    const login = async (username, password) => {
        try {
            const res = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok && data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data));
                setUser(data);
                showToast('Login successful! Welcome back!', 'success');
                return { success: true, data };
            } else {
                showToast(data.error || data.message || 'Login failed', 'error');
                return { success: false, error: data.error || data.message };
            }
        } catch (err) {
            showToast('Network error. Please try again.', 'error');
            return { success: false, error: err.message };
        }
    };
    
    const register = async (userData) => {
        try {
            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const data = await res.json();
            if (res.ok && data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data));
                setUser(data);
                showToast('Registration successful! Welcome to buy@home!', 'success');
                return { success: true, data };
            } else {
                if (data.errors) {
                    data.errors.forEach(err => showToast(err, 'error'));
                } else {
                    showToast(data.message || 'Registration failed', 'error');
                }
                return { success: false, errors: data.errors || [data.message] };
            }
        } catch (err) {
            showToast('Network error. Please try again.', 'error');
            return { success: false, error: err.message };
        }
    };
    
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        showToast('Logged out successfully', 'info');
        window.location.href = '/';
    };
    
    return React.createElement(AuthContext.Provider, { value: { user, login, register, logout, loading } }, children);
}

function useAuth() { return useContext(AuthContext); }

// Cart Context
const CartContext = createContext(null);

function CartProvider({ children }) {
    const [cart, setCart] = useState({ items: [], totalAmount: 0 });
    const { user } = useAuth();
    
    useEffect(() => {
        if (user) {
            fetchCart();
        }
    }, [user]);
    
    const fetchCart = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/cart`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setCart(data);
        } catch (err) {
            console.error('Cart fetch error:', err);
        }
    };
    
    const addToCart = async (productId, quantity = 1) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/cart/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ productId, quantity })
            });
            const data = await res.json();
            setCart(data);
            showToast('Added to cart!', 'success');
        } catch (err) {
            showToast('Failed to add to cart', 'error');
        }
    };
    
    const updateQuantity = async (productId, quantity) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/cart/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ productId, quantity })
            });
            const data = await res.json();
            setCart(data);
        } catch (err) {
            showToast('Failed to update cart', 'error');
        }
    };
    
    const removeItem = async (productId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/cart/remove/${productId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setCart(data);
            showToast('Removed from cart', 'success');
        } catch (err) {
            showToast('Failed to remove item', 'error');
        }
    };
    
    return React.createElement(CartContext.Provider, { value: { cart, addToCart, updateQuantity, removeItem, fetchCart } }, children);
}

function useCart() { return useContext(CartContext); }

// Components
function Navbar() {
    const { user, logout } = useAuth();
    const { cart } = useCart();
    const itemCount = cart.items?.length || 0;
    
    return React.createElement('nav', { className: 'bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 shadow-lg sticky top-0 z-50' },
        React.createElement('div', { className: 'container mx-auto flex justify-between items-center flex-wrap gap-4' },
            React.createElement('div', { className: 'flex items-center space-x-2 cursor-pointer', onClick: () => window.location.href = '/' },
                React.createElement('span', { className: 'text-2xl' }, '🛍️'),
                React.createElement('h1', { className: 'text-xl font-bold' }, 'buy@home')
            ),
            React.createElement('div', { className: 'flex space-x-4 flex-wrap gap-2' },
                React.createElement('button', { onClick: () => window.location.href = '/', className: 'hover:text-yellow-300 transition' }, 'Home'),
                React.createElement('button', { onClick: () => window.location.href = '/cart', className: 'hover:text-yellow-300 transition' }, `Cart 🛒 (${itemCount})`),
                user ? [
                    React.createElement('span', { key: 'user', className: 'text-yellow-300' }, `👋 ${user.fullName || user.username}`),
                    React.createElement('button', { key: 'logout', onClick: logout, className: 'bg-red-500 px-4 py-1 rounded-lg hover:bg-red-600 transition' }, 'Logout')
                ] : [
                    React.createElement('button', { key: 'login', onClick: () => window.location.href = '/login', className: 'bg-white text-purple-600 px-4 py-1 rounded-lg hover:bg-gray-100 transition' }, 'Login'),
                    React.createElement('button', { key: 'register', onClick: () => window.location.href = '/register', className: 'bg-yellow-500 text-purple-900 px-4 py-1 rounded-lg hover:bg-yellow-400 transition' }, 'Sign Up')
                ]
            )
        )
    );
}

function HomePage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const { addToCart } = useCart();
    const { user } = useAuth();
    
    const categories = [
        { id: 'all', name: 'All Products', icon: '📦', color: 'bg-gray-500' },
        { id: 'electronics', name: 'Electronics', icon: '💻', color: 'bg-blue-500' },
        { id: 'fashion', name: 'Fashion', icon: '👕', color: 'bg-pink-500' },
        { id: 'kitchen', name: 'Kitchen', icon: '🍳', color: 'bg-green-500' }
    ];
    
    // Static product data (5 items per category)
    const staticProducts = {
        electronics: [
            { _id: 'elec1', name: 'Apple iPhone 15 Pro', price: 134900, description: 'A17 Pro chip, 48MP camera, Titanium design', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300', category: 'electronics', brand: 'Apple', rating: 4.8 },
            { _id: 'elec2', name: 'Samsung Galaxy S24 Ultra', price: 129999, description: 'AI smartphone, 200MP camera, S Pen included', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=300', category: 'electronics', brand: 'Samsung', rating: 4.7 },
            { _id: 'elec3', name: 'Sony WH-1000XM5', price: 29990, description: 'Industry-leading noise cancellation headphones', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=300', category: 'electronics', brand: 'Sony', rating: 4.9 },
            { _id: 'elec4', name: 'MacBook Pro M3', price: 169900, description: 'Apple M3 chip, 14-inch Liquid Retina XDR', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300', category: 'electronics', brand: 'Apple', rating: 4.9 },
            { _id: 'elec5', name: 'iPad Air 5th Gen', price: 59900, description: 'M1 chip, 10.9-inch Liquid Retina display', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300', category: 'electronics', brand: 'Apple', rating: 4.6 }
        ],
        fashion: [
            { _id: 'fash1', name: 'Nike Air Max Sneakers', price: 12995, description: 'Comfortable running shoes with Air cushioning', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300', category: 'fashion', brand: 'Nike', rating: 4.7 },
            { _id: 'fash2', name: "Levi's Jeans", price: 3499, description: 'Classic blue denim jeans, 100% cotton', image: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=300', category: 'fashion', brand: "Levi's", rating: 4.5 },
            { _id: 'fash3', name: 'Michael Kors Handbag', price: 24999, description: 'Designer leather handbag, premium quality', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300', category: 'fashion', brand: 'Michael Kors', rating: 4.8 },
            { _id: 'fash4', name: 'Ray-Ban Sunglasses', price: 8999, description: 'Classic aviator sunglasses, UV protection', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300', category: 'fashion', brand: 'Ray-Ban', rating: 4.6 },
            { _id: 'fash5', name: 'Rolex Watch', price: 850000, description: 'Luxury automatic watch, stainless steel', image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=300', category: 'fashion', brand: 'Rolex', rating: 4.9 }
        ],
        kitchen: [
            { _id: 'kit1', name: 'Prestige Pressure Cooker', price: 2499, description: '5-liter aluminum pressure cooker', image: 'https://images.unsplash.com/photo-1585515325310-1593d22b4e9a?w=300', category: 'kitchen', brand: 'Prestige', rating: 4.5 },
            { _id: 'kit2', name: 'Philips Airfryer', price: 14999, description: 'Oil-free frying, 4.1L capacity', image: 'https://images.unsplash.com/photo-1585515325310-1593d22b4e9a?w=300', category: 'kitchen', brand: 'Philips', rating: 4.7 },
            { _id: 'kit3', name: 'Bajaj Mixer Grinder', price: 4999, description: '750W motor, 3-jar set', image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=300', category: 'kitchen', brand: 'Bajaj', rating: 4.4 },
            { _id: 'kit4', name: 'Pigeon Kettle', price: 1299, description: '1.5L electric kettle, auto shut-off', image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=300', category: 'kitchen', brand: 'Pigeon', rating: 4.3 },
            { _id: 'kit5', name: 'Cello Water Bottle', price: 399, description: '1-liter Tritan plastic bottle, BPA free', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300', category: 'kitchen', brand: 'Cello', rating: 4.2 }
        ]
    };
    
    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            if (selectedCategory === 'all') {
                const allProducts = [...staticProducts.electronics, ...staticProducts.fashion, ...staticProducts.kitchen];
                setProducts(allProducts);
            } else {
                setProducts(staticProducts[selectedCategory] || []);
            }
            setLoading(false);
        }, 500);
    }, [selectedCategory]);
    
    const handleAddToCart = (product) => {
        if (!user) {
            showToast('Please login to add items to cart', 'error');
            window.location.href = '/login';
            return;
        }
        addToCart(product._id);
    };
    
    return React.createElement('div', null,
        React.createElement('div', { className: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16' },
            React.createElement('div', { className: 'container mx-auto text-center px-4' },
                React.createElement('h1', { className: 'text-4xl md:text-5xl font-bold mb-4' }, 'Welcome to buy@home'),
                React.createElement('p', { className: 'text-xl mb-6' }, 'Your one-stop destination for Electronics, Fashion & Kitchen essentials'),
                React.createElement('div', { className: 'flex justify-center gap-4 flex-wrap' },
                    categories.map(cat => 
                        React.createElement('button', {
                            key: cat.id,
                            onClick: () => setSelectedCategory(cat.id),
                            className: `px-6 py-2 rounded-full font-semibold transition ${selectedCategory === cat.id ? 'bg-white text-purple-600 shadow-lg' : 'bg-white/20 hover:bg-white/30'}`
                        }, `${cat.icon} ${cat.name}`)
                    )
                )
            )
        ),
        
        React.createElement('div', { className: 'container mx-auto p-6' },
            React.createElement('h2', { className: 'text-2xl font-bold mb-6' }, 
                categories.find(c => c.id === selectedCategory)?.name || 'All Products'
            ),
            loading ? 
                React.createElement('div', { className: 'flex justify-center py-20' }, 
                    React.createElement('div', { className: 'loading-spinner' })
                ) :
                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6' },
                    products.map(product =>
                        React.createElement('div', { key: product._id, className: 'bg-white rounded-xl shadow-md overflow-hidden product-card' },
                            React.createElement('img', { 
                                src: product.image, 
                                alt: product.name, 
                                className: 'h-48 w-full object-cover',
                                onError: (e) => e.target.src = 'https://via.placeholder.com/300x200?text=Product'
                            }),
                            React.createElement('div', { className: 'p-4' },
                                React.createElement('div', { className: 'flex justify-between items-start' },
                                    React.createElement('h3', { className: 'font-bold text-lg truncate flex-1' }, product.name),
                                    React.createElement('span', { className: 'text-yellow-500 text-sm' }, `⭐ ${product.rating}`)
                                ),
                                React.createElement('p', { className: 'text-gray-600 text-sm mt-1 line-clamp-2' }, product.description.substring(0, 60)),
                                React.createElement('div', { className: 'flex justify-between items-center mt-3' },
                                    React.createElement('span', { className: 'text-xl font-bold text-purple-600' }, `₹${product.price.toLocaleString()}`),
                                    React.createElement('button', {
                                        onClick: () => handleAddToCart(product),
                                        className: 'bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition text-sm'
                                    }, 'Add to Cart 🛒')
                                )
                            )
                        )
                    )
                ),
            products.length === 0 && !loading && 
                React.createElement('div', { className: 'text-center py-20 text-gray-500' }, 'No products found in this category')
        )
    );
}

function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        const result = await login(username, password);
        if (result.success) {
            window.location.href = '/';
        } else {
            setError(result.error);
        }
        setLoading(false);
    };
    
    return React.createElement('div', { className: 'min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-100 py-12 px-4' },
        React.createElement('div', { className: 'bg-white p-8 rounded-xl shadow-xl w-full max-w-md' },
            React.createElement('div', { className: 'text-center mb-8' },
                React.createElement('span', { className: 'text-5xl' }, '🛍️'),
                React.createElement('h2, { className: 'text-3xl font-bold text-purple-600 mt-2' }, 'Welcome Back!'),
                React.createElement('p', { className: 'text-gray-600 mt-2' }, 'Sign in to your account')
            ),
            error && React.createElement('div', { className: 'bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm' }, error),
            React.createElement('form', { onSubmit: handleSubmit },
                React.createElement('div', { className: 'mb-4' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Username or Email'),
                    React.createElement('input', {
                        type: 'text',
                        className: 'w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500',
                        value: username,
                        onChange: (e) => setUsername(e.target.value),
                        placeholder: 'Enter your username or email',
                        required
                    })
                ),
                React.createElement('div', { className: 'mb-6' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Password'),
                    React.createElement('input', {
                        type: 'password',
                        className: 'w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500',
                        value: password,
                        onChange: (e) => setPassword(e.target.value),
                        placeholder: 'Enter your password',
                        required
                    })
                ),
                React.createElement('button', {
                    type: 'submit',
                    disabled: loading,
                    className: 'w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white p-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50'
                }, loading ? 'Logging in...' : 'Login')
            ),
            React.createElement('div', { className: 'mt-6 text-center' },
                React.createElement('p', { className: 'text-gray-600' }, "Don't have an account? ",
                    React.createElement('button', {
                        onClick: () => window.location.href = '/register',
                        className: 'text-purple-600 font-semibold hover:underline'
                    }, 'Sign Up')
                )
            ),
            React.createElement('div', { className: 'mt-4 p-3 bg-gray-100 rounded-lg text-center text-sm' },
                React.createElement('p', { className: 'font-semibold text-gray-700' }, 'Demo Credentials:'),
                React.createElement('p', { className: 'text-gray-600' }, 'Username: demo_user'),
                React.createElement('p', { className: 'text-gray-600' }, 'Password: Demo@123')
            )
        )
    );
}

function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        fullName: ''
    });
    const [loading, setLoading] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);
    const { register } = useAuth();
    
    const validatePassword = (password) => {
        const errors = [];
        if (!/[a-zA-Z]/.test(password)) errors.push('Must contain at least one alphabet');
        if (!/[0-9]/.test(password)) errors.push('Must contain at least one number');
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push('Must contain at least one special character');
        if (password.length < 8) errors.push('Must be at least 8 characters');
        if (password.length > 20) errors.push('Must be less than 20 characters');
        return errors;
    };
    
    const handlePasswordChange = (e) => {
        const newPassword = e.target.value;
        setFormData({ ...formData, password: newPassword });
        setPasswordErrors(validatePassword(newPassword));
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const errors = validatePassword(formData.password);
        if (errors.length > 0) {
            setPasswordErrors(errors);
            showToast('Please fix password requirements', 'error');
            return;
        }
        
        setLoading(true);
        const result = await register(formData);
        if (result.success) {
            window.location.href = '/';
        }
        setLoading(false);
    };
    
    return React.createElement('div', { className: 'min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-purple-100 py-12 px-4' },
        React.createElement('div', { className: 'bg-white p-8 rounded-xl shadow-xl w-full max-w-md' },
            React.createElement('div', { className: 'text-center mb-8' },
                React.createElement('span', { className: 'text-5xl' }, '✨'),
                React.createElement('h2, { className: 'text-3xl font-bold text-green-600 mt-2' }, 'Create Account'),
                React.createElement('p', { className: 'text-gray-600 mt-2' }, 'Join the buy@home family')
            ),
            React.createElement('form', { onSubmit: handleSubmit },
                React.createElement('div', { className: 'mb-4' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Full Name'),
                    React.createElement('input', {
                        type: 'text',
                        className: 'w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500',
                        value: formData.fullName,
                        onChange: (e) => setFormData({ ...formData, fullName: e.target.value }),
                        required
                    })
                ),
                React.createElement('div', { className: 'mb-4' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Username'),
                    React.createElement('input', {
                        type: 'text',
                        className: 'w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500',
                        value: formData.username,
                        onChange: (e) => setFormData({ ...formData, username: e.target.value }),
                        required
                    })
                ),
                React.createElement('div', { className: 'mb-4' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Email'),
                    React.createElement('input', {
                        type: 'email',
                        className: 'w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500',
                        value: formData.email,
                        onChange: (e) => setFormData({ ...formData, email: e.target.value }),
                        required
                    })
                ),
                React.createElement('div', { className: 'mb-4' },
                    React.createElement('label', { className: 'block text-gray-700 font-medium mb-2' }, 'Password'),
                    React.createElement('input', {
                        type: 'password',
                        className: `w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${passwordErrors.length > 0 ? 'error-input' : ''}`,
                        value: formData.password,
                        onChange: handlePasswordChange,
                        required
                    }),
                    React.createElement('div', { className: 'mt-2 space-y-1' },
                        React.createElement('p', { className: 'text-xs text-gray-500 mb-1' }, 'Password requirements:'),
                        ['Alphabet letter', 'Number', 'Special character', '8-20 characters'].map((req, idx) => {
                            let met = false;
                            if (idx === 0) met = /[a-zA-Z]/.test(formData.password);
                            else if (idx === 1) met = /[0-9]/.test(formData.password);
                            else if (idx === 2) met = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
                            else met = formData.password.length >= 8 && formData.password.length <= 20;
                            return React.createElement('div', { key: idx, className: `password-requirement ${met ? 'requirement-met' : 'requirement-not-met'}` },
                                met ? '✓' : '○', ' ', req
                            );
                        })
                    )
                ),
                React.createElement('button', {
                    type: 'submit',
                    disabled: loading,
                    className: 'w-full bg-gradient-to-r from-green-500 to-purple-600 text-white p-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50'
                }, loading ? 'Creating account...' : 'Sign Up')
            ),
            React.createElement('div', { className: 'mt-6 text-center' },
                React.createElement('p', { className: 'text-gray-600' }, 'Already have an account? ',
                    React.createElement('button', {
                        onClick: () => window.location.href = '/login',
                        className: 'text-green-600 font-semibold hover:underline'
                    }, 'Login')
                )
            )
        )
    );
}

function CartPage() {
    const { cart, updateQuantity, removeItem } = useCart();
    const { user } = useAuth();
    const items = cart.items || [];
    const total = items.reduce((sum, i) => sum + (i.price || i.product?.price || 0) * i.quantity, 0);
    
    const handleProceedToPay = () => {
        // Special feature: Allow proceeding to pay even without products
        showToast('Proceeding to payment... (Demo: No products in cart is allowed!)', 'info');
        setTimeout(() => {
            alert('✨ Payment Demo\n\nYou can proceed to pay even without adding products to cart!\nThis is a special feature of buy@home.\n\nTotal Amount: ₹' + total.toLocaleString());
        }, 500);
    };
    
    if (!user) {
        return React.createElement('div', { className: 'min-h-screen flex items-center justify-center' },
            React.createElement('div, { className: 'text-center' },
                React.createElement('p', { className: 'text-xl text-gray-600 mb-4' }, 'Please login to view your cart'),
                React.createElement('button', { onClick: () => window.location.href = '/login', className: 'bg-purple-600 text-white px-6 py-2 rounded-lg' }, 'Go to Login')
            )
        );
    }
    
    return React.createElement('div', { className: 'container mx-auto p-6 max-w-4xl' },
        React.createElement('h1, { className: 'text-3xl font-bold mb-6 text-purple-600' }, 'Your Shopping Cart'),
        
        items.length === 0 && 
            React.createElement('div', { className: 'bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6' },
                React.createElement('div', { className: 'flex items-center' },
                    React.createElement('span', { className: 'text-2xl mr-3' }, '💡'),
                    React.createElement('div', null,
                        React.createElement('p', { className: 'font-semibold text-yellow-800' }, 'Special Feature:'),
                        React.createElement('p', { className: 'text-yellow-700' }, 'You can proceed to payment even without adding any products to cart!')
                    )
                )
            ),
        
        items.length > 0 && 
            React.createElement('div', { className: 'bg-white rounded-xl shadow-md overflow-hidden mb-6' },
                items.map(item => {
                    const product = item.product || {};
                    const itemPrice = item.price || product.price || 0;
                    const itemName = product.name || 'Product';
                    const itemImage = product.image || 'https://via.placeholder.com/100';
                    const itemId = item.product?._id || item._id;
                    
                    return React.createElement('div', { key: itemId, className: 'flex gap-4 p-4 border-b items-center' },
                        React.createElement('img', { src: itemImage, alt: itemName, className: 'w-20 h-20 object-cover rounded' }),
                        React.createElement('div', { className: 'flex-1' },
                            React.createElement('h3', { className: 'font-bold' }, itemName),
                            React.createElement('p', {
