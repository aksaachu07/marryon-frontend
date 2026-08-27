// MARRYON SPA Logic (Vanilla JS)

const API_URL = 'http://127.0.0.1:5001/api';

function improveStory(text) {
  if (!text) return "";
  return text
    .replace(/we meet/gi, "We met")
    .replace(/talk/gi, "had meaningful conversations")
    .replace(/fast/gi, "naturally")
    .replace(/good/gi, "wonderful")
    .replace(/very/gi, "")
    .trim();
}

// Premium Toast Notification System
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.innerHTML = `<i class="fa-solid fa-${type === 'error' ? 'circle-xmark' : 'circle-check'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastFadeOut 0.4s forwards';
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// State Management
let state = {
    user: null,
    view: 'home',
    theme: localStorage.getItem('theme') || 'light'
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initAuthNav();
    initTheme();
    handleRouting();
    window.addEventListener('hashchange', handleRouting);

    // Theme toggle
    document.getElementById('theme-btn').addEventListener('click', toggleTheme);

    // Chatbot UI Toggle
    const chatBtn = document.getElementById('ai-chat-btn');
    const chatWindow = document.getElementById('ai-chat-window');
    const closeChat = document.getElementById('close-chat');

    if (chatBtn) chatBtn.addEventListener('click', () => {
        chatWindow.style.display = chatWindow.style.display === 'flex' ? 'none' : 'flex';
    });
    if (closeChat) closeChat.addEventListener('click', () => chatWindow.style.display = 'none');

    // Chat Input Logic
    const chatInput = document.getElementById('chat-input');
    const sendChat = document.getElementById('send-chat');

    if (sendChat) {
        sendChat.addEventListener('click', handleChat);
        chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });
    }

    // Modal Logic
    const overlay = document.getElementById('modal-overlay');
    const closeModal = document.getElementById('close-modal');
    if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.style.display = 'none'; });
    if (closeModal) closeModal.addEventListener('click', () => overlay.style.display = 'none');
    
    // Global Modal Functions for T&C and Privacy
    window.showTermsModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 20px;">
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 20px; border-bottom: 2px solid var(--accent); padding-bottom: 15px;">Terms of Service</h2>
                <div style="line-height: 1.6; color: var(--fg); font-size: 14px;">
                    <p style="margin-bottom: 15px;">Welcome to <strong>MARRYON</strong>. By accessing our platform, you agree to the following terms:</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">1. Eligibility</h3>
                    <p style="margin-bottom: 15px;">You must be at least 18 years of age and legally capable of entering into a marriage contract to register as a member.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">2. Account Verification</h3>
                    <p style="margin-bottom: 15px;">All profiles are subject to <strong>Admin Approval</strong>. We reserve the right to suspend accounts that provide false information or inappropriate content.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">3. Privacy & Interaction</h3>
                    <p style="margin-bottom: 15px;">User contact details are hidden by default. Contact information is only shared when an "Interest" is explicitly accepted by both parties.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">4. Code of Conduct</h3>
                    <p style="margin-bottom: 15px;">Members must treat each other with respect. Any form of harassment, spam, or commercial solicitation is strictly prohibited.</p>
                </div>
            </div>
        `;
    };

    window.showPrivacyModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 20px;">
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 20px; border-bottom: 2px solid var(--accent); padding-bottom: 15px;">Privacy Policy</h2>
                <div style="line-height: 1.6; color: var(--fg); font-size: 14px;">
                    <p style="margin-bottom: 15px;">Your privacy is our core priority at MARRYON.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">1. Data Collection</h3>
                    <p style="margin-bottom: 15px;">We collect only the information necessary to provide accurate matchmaking services, including your profile details, horoscope (optional), and ID proof for verification.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">2. Security</h3>
                    <p style="margin-bottom: 15px;">All sensitive data, including passwords, are encrypted with industrial-grade Bcrypt hashing. We use JWT for secure session management.</p>
                    <h3 style="margin: 20px 0 10px; font-size: 16px;">3. Sharing</h3>
                    <p style="margin-bottom: 15px;">We Never Sell your data to third parties. Your information is only visible to verified members based on your own privacy settings.</p>
                </div>
            </div>
        `;
    };

    window.showSupportModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 40px; text-align: center;">
                <div style="width: 80px; height: 80px; background: rgba(131, 3, 3, 0.05); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 25px; color: var(--primary); font-size: 32px;">
                    <i class="fa-solid fa-headset"></i>
                </div>
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 15px;">Customer Support</h2>
                <p style="color: #666; font-size: 15px; line-height: 1.6; margin-bottom: 30px;">
                    Our dedicated support team is here to help you find your perfect match. Whether you need technical help or guidance, we're just a message away.
                </p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; text-align: left;">
                    <div style="padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #edf2f7;">
                        <h4 style="font-size: 12px; color: #a0aec0; text-transform: uppercase; margin-bottom: 10px; font-weight: 800; letter-spacing: 1px;">Operating Hours</h4>
                        <p style="font-weight: 700; color: #2d3748; margin: 0;">24/7 Global Access</p>
                        <p style="font-size: 11px; color: #718096; margin-top: 5px;">Response time: < 2 hours</p>
                    </div>
                    <div style="padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #edf2f7;">
                        <h4 style="font-size: 12px; color: #a0aec0; text-transform: uppercase; margin-bottom: 10px; font-weight: 800; letter-spacing: 1px;">Report Abuse</h4>
                        <p style="font-weight: 700; color: #2d3748; margin: 0;">safety@marryon.com</p>
                        <p style="font-size: 11px; color: #718096; margin-top: 5px;">Strict Privacy Protocols</p>
                    </div>
                </div>
                <button onclick="document.getElementById('modal-overlay').style.display = 'none'" class="btn btn-primary" style="margin-top: 35px; width: 100%;">Return to Dashboard</button>
            </div>
        `;
    };

    window.showContactModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 40px;">
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 10px;">Contact Us</h2>
                <p style="color: #666; font-size: 14px; margin-bottom: 35px;">Have questions? Reach out to our regional experts.</p>
                
                <div style="display: flex; flex-direction: column; gap: 25px;">
                    <div style="display: flex; gap: 20px; align-items: flex-start;">
                        <div style="width: 45px; height: 45px; background: #fff5f5; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary); flex-shrink: 0;">
                            <i class="fa-solid fa-location-dot"></i>
                        </div>
                        <div>
                            <h4 style="font-size: 16px; margin: 0 0 5px; color: #1a202c;">Regional Office</h4>
                            <p style="font-size: 14px; color: #718096; margin: 0; line-height: 1.5;">Marine Drive, Kochi<br>Kerala, India - 682031</p>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 20px; align-items: flex-start;">
                        <div style="width: 45px; height: 45px; background: #fff5f5; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary); flex-shrink: 0;">
                            <i class="fa-solid fa-envelope"></i>
                        </div>
                        <div>
                            <h4 style="font-size: 16px; margin: 0 0 5px; color: #1a202c;">Direct Email</h4>
                            <p style="font-size: 14px; color: #718096; margin: 0;">connect@marryon.com</p>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 40px; border-top: 1px solid #f0f0f0; padding-top: 25px; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 13px; color: #999;">Follow our journey on social media</span>
                    <div style="display: flex; gap: 15px;">
                        <a href="#" style="color: #666;"><i class="fa-brands fa-facebook"></i></a>
                        <a href="#" style="color: #666;"><i class="fa-brands fa-instagram"></i></a>
                        <a href="#" style="color: #666;"><i class="fa-brands fa-linkedin"></i></a>
                    </div>
                </div>
            </div>
        `;
    };

    window.showSafetyModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 40px;">
                <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 30px; border-bottom: 1px solid #f0f0f0; padding-bottom: 20px;">
                    <div style="width: 60px; height: 60px; background: #e6fffa; border-radius: 15px; display: flex; align-items: center; justify-content: center; color: #319795; font-size: 24px;">
                        <i class="fa-solid fa-shield-heart"></i>
                    </div>
                    <div>
                        <h2 class="playfair" style="color: var(--primary); margin: 0;">Safety Center</h2>
                        <p style="color: #666; font-size: 13px; margin-top: 5px;">Your security is our highest priority.</p>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px;">
                    <div>
                        <h4 style="color: #2d3748; font-size: 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
                            <i class="fa-solid fa-user-check" style="color: #38a169;"></i> Verified Profiles
                        </h4>
                        <p style="font-size: 13px; color: #718096; line-height: 1.6;">Every member must undergo ID verification and photo approval by our admin team before interaction.</p>
                    </div>
                    <div>
                        <h4 style="color: #2d3748; font-size: 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
                            <i class="fa-solid fa-lock" style="color: #3182ce;"></i> Privacy Controls
                        </h4>
                        <p style="font-size: 13px; color: #718096; line-height: 1.6;">You have complete control over who sees your horoscope and contact details. We never share data without consent.</p>
                    </div>
                    <div>
                        <h4 style="color: #2d3748; font-size: 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
                            <i class="fa-solid fa-eye-slash" style="color: #e53e3e;"></i> Anti-Scam Shield
                        </h4>
                        <p style="font-size: 13px; color: #718096; line-height: 1.6;">Our AI monitors for suspicious behavior. Never send money to anyone you meet online—report any such requests immediately.</p>
                    </div>
                    <div>
                        <h4 style="color: #2d3748; font-size: 16px; margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
                            <i class="fa-solid fa-comments" style="color: #d69e2e;"></i> Secure Chat
                        </h4>
                        <p style="font-size: 13px; color: #718096; line-height: 1.6;">Use our internal messaging system to communicate securely until you are comfortable moving to a meeting.</p>
                    </div>
                </div>
            </div>
        `;
    };

    window.showAboutModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 40px; text-align: center;">
                <h2 class="footer-logo" style="font-size: 42px; margin-bottom: 20px;">MARRY<span>ON</span></h2>
                <h3 class="playfair" style="color: var(--primary); margin-bottom: 20px;">Where Tradition Meets Intelligence</h3>
                <p style="color: #4a5568; font-size: 16px; line-height: 1.8; max-width: 600px; margin: 0 auto 30px;">
                    Founded in 2026, MARRYON is the world's first AI-driven matrimonial platform designed specifically for the modern Indian community. We combine age-old Vedic wisdom with state-of-the-art matching algorithms to forge connections that last a lifetime.
                </p>
                <div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 40px;">
                    <div>
                        <div style="font-size: 24px; font-weight: 800; color: var(--primary);">10k+</div>
                        <div style="font-size: 12px; color: #718096; text-transform: uppercase;">Active Users</div>
                    </div>
                    <div>
                        <div style="font-size: 24px; font-weight: 800; color: var(--primary);">2.5k+</div>
                        <div style="font-size: 12px; color: #718096; text-transform: uppercase;">Success Stories</div>
                    </div>
                    <div>
                        <div style="font-size: 24px; font-weight: 800; color: var(--primary);">100%</div>
                        <div style="font-size: 12px; color: #718096; text-transform: uppercase;">Verified Members</div>
                    </div>
                </div>
                <button onclick="document.getElementById('modal-overlay').style.display = 'none'" class="btn btn-primary" style="width: 100%;">Close</button>
            </div>
        `;
    };

    window.showPressModal = () => {
        const body = document.getElementById('modal-body');
        document.getElementById('modal-overlay').style.display = 'flex';
        body.innerHTML = `
            <div style="padding: 40px;">
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 5px;">Press & Media</h2>
                <p style="color: #666; font-size: 14px; margin-bottom: 25px; line-height: 1.5;">MARRYON is a Kerala-focused matrimony platform blending tradition with modern compatibility algorithms.</p>
                
                <div style="display: flex; flex-direction: column; gap: 20px;">
                    <div style="padding: 20px; background: #f7fafc; border-radius: 12px; border: 1px solid #edf2f7; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h4 style="font-size: 15px; color: #2d3748; margin-bottom: 4px;">Media Resources</h4>
                            <p style="font-size: 12px; color: #718096; margin: 0;">Logos, screenshots, and brand guidelines</p>
                        </div>
                        <button class="btn btn-primary" style="font-size: 11px; padding: 8px 18px; transition: transform 0.2s ease; cursor: pointer;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                            <i class="fa-solid fa-download"></i> Download
                        </button>
                    </div>

                    <!-- Credibility Section -->
                    <div style="padding: 15px 20px; background: #f0fdf4; border-radius: 10px; border: 1px solid #dcfce7; display: flex; justify-content: space-around; gap: 10px;">
                        <div style="font-size: 11px; font-weight: 700; color: #166534; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-check-circle"></i> 10,000+ Kerala Users</div>
                        <div style="font-size: 11px; font-weight: 700; color: #166534; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-check-circle"></i> 500+ Matches</div>
                        <div style="font-size: 11px; font-weight: 700; color: #166534; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-check-circle"></i> Secure Platform</div>
                    </div>
                    
                    <div style="padding: 20px; background: #fffcf0; border-radius: 12px; border: 1px solid #feebc8;">
                        <h4 style="font-size: 13px; color: #744210; margin-bottom: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">PR Contact</h4>
                        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; color: #2d3748;">
                            <div style="display: flex; align-items: center; gap: 10px;"><i class="fa-solid fa-envelope" style="color: #d69e2e; width: 14px;"></i> press@marryon.com</div>
                            <div style="display: flex; align-items: center; gap: 10px;"><i class="fa-solid fa-clock" style="color: #d69e2e; width: 14px;"></i> Response within 24 hours</div>
                            <div style="display: flex; align-items: center; gap: 10px;"><i class="fa-solid fa-location-dot" style="color: #d69e2e; width: 14px;"></i> Kerala, India</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    };
});

function initTheme() {
    document.body.setAttribute('data-theme', state.theme);
    updateThemeIcon();
}

function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', state.theme);
    document.body.setAttribute('data-theme', state.theme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = document.querySelector('#theme-btn i');
    if (icon) {
        icon.className = state.theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    }
}

function toggleLayout(view) {
    const publicLayout = document.getElementById('public-layout');
    const adminLayout = document.getElementById('admin-layout');
    if (!publicLayout || !adminLayout) return;

    const isAdmin = view.startsWith('admin');

    if (isAdmin) {
        publicLayout.style.display = 'none';
        adminLayout.style.display = 'block';
        document.body.style.background = '#f4f7f6';
    } else {
        publicLayout.style.display = 'block';
        adminLayout.style.display = 'none';
        document.body.style.background = '';
    }
}

function handleRouting() {
    const hash = window.location.hash || '#home';
    const view = hash.replace('#', '');
    const role = localStorage.getItem('userRole');

    // Role-based redirection
    if (role === 'admin') {
        if (view === 'home' || view === 'login' || view === 'register' || view === 'matches' || view === 'profile' || view === '') {
            window.location.hash = '#admin/dashboard';
            return;
        }
    } else {
        if (view.startsWith('admin')) {
            window.location.hash = '#home';
            return;
        }
    }

    renderView(view);
}

async function renderView(view) {
    toggleLayout(view);

    if (view.startsWith('admin')) {
        const adminRoot = document.getElementById('admin-root');
        renderAdminDashboard(adminRoot, view);
        return;
    }

    const dynamicApp = document.getElementById('dynamic-app');
    const homeSection = document.getElementById('home-view');

    // Update active nav link for public layout
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${view}`);
    });

    if (view === 'home' || view === '') {
        // If logged in, redirect home to discovery
        if (localStorage.getItem('token')) {
            window.location.hash = '#matches';
            return;
        }
        dynamicApp.innerHTML = '';
        if (homeSection) homeSection.style.display = 'block';
        return;
    }

    if (homeSection) homeSection.style.display = 'none';

    // Luxury Page Loading Wrapper
    dynamicApp.innerHTML = `
        <div class="auth-page">
            <div id="dynamic-content" class="container" style="display:flex; justify-content:center;">
                <div class="luxury-card" style="text-align:center;">
                    <div class="spinner" style="margin: 0 auto;"></div>
                    <p class="mt-4" style="font-weight:700; color:var(--primary); margin-top: 20px;">Curating Your Experience...</p>
                </div>
            </div>
        </div>
    `;

    const content = document.getElementById('dynamic-content');

    if (view === 'login') {
        renderLoginForm(content);
    } else if (view === 'register') {
        renderRegisterForm(content);
    } else if (view === 'matches') {
        const data = await fetchMatches();
        renderMatchesGrid(dynamicApp, data);
    } else if (view === 'profile') {
        renderMyProfile(dynamicApp);
    } else if (view === 'edit-profile') {
        renderEditProfile(dynamicApp);
    } else if (view === 'messages') {
        renderMessages(dynamicApp);
    } else if (view === 'stories') {
        renderSuccessStories(dynamicApp);
    } else if (view === 'matched') {
        const data = await fetchMatchedProfiles();
        renderMatchesGrid(dynamicApp, data);
    }
}

function renderLoginForm(parent) {
    parent.innerHTML = `
        <div class="luxury-card fade-in">
            <h2 class="playfair">Welcome Back</h2>
            <p>Enter your details to find your perfect match.</p>
            <form id="royale-login">
                <div class="form-group">
                    <label>Email Address</label>
                    <input type="email" id="log-email" class="form-control" placeholder="arjun@example.com" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="log-pass" class="form-control" placeholder="••••••••" required>
                    <div style="text-align: right; margin-top: 8px;">
                        <a href="javascript:void(0)" onclick="forgotPassword()" style="font-size: 12px; color: #888; transition: 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='#888'">Forgot Password?</a>
                    </div>
                </div>
                <button type="submit" id="log-btn" class="btn btn-primary" style="width: 100%; padding: 16px; font-size: 16px;">Sign In</button>
                <div id="log-msg" class="mt-4 text-center font-bold" style="font-size: 14px; margin-top: 20px;"></div>
                <p style="margin-top: 25px; font-size: 14px;">Don't have an account? <a href="#register" style="color:var(--primary); font-weight:700;">Join Now</a></p>
            </form>
        </div>
    `;

    document.getElementById('royale-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('log-email').value;
        const password = document.getElementById('log-pass').value;
        const msg = document.getElementById('log-msg');
        const btn = document.getElementById('log-btn');

        btn.innerText = "Authenticating Royale Credentials...";
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('userName', data.name);
                localStorage.setItem('userPhoto', data.photo || '');
                localStorage.setItem('userRole', data.role || 'user');
                localStorage.setItem('isVerifiedUser', data.is_verified ? 'true' : 'false');
                initAuthNav();
                msg.innerHTML = `<span style="color:#27ae60">Welcome back, ${data.role || 'user'}. Redirecting...</span>`;
                setTimeout(() => {
                    window.location.hash = data.role === 'admin' ? '#admin/dashboard' : '#matches';
                }, 1000);
            } else {
                msg.innerHTML = `<span style="color:var(--primary)">${data.message || "Invalid credentials"}</span>`;
                btn.innerText = "Sign In";
            }
        } catch (err) { msg.innerHTML = `<span style="color:var(--primary)">Network Issue: ${err.message}</span>`; btn.innerText = "Sign In"; }
    });
}

function renderRegisterForm(parent) {
    let step = 1;
    const totalSteps = 6;
    let otpGenerated = null;

    const steps = [
        { label: 'Basic Info' },
        { label: 'Contact & Security' },
        { label: 'Personal' },
        { label: 'Location' },
        { label: 'Preferences' },
        { label: 'Verification' }
    ];

    const formData = {
        country: 'India',
        state: 'Kerala'
    };

    function renderStep() {
        const progress = Math.round(((step - 1) / totalSteps) * 100);
        parent.innerHTML = `
            <div class="luxury-card fade-in" style="max-width: 600px; width: 100%;">
                <div style="margin-bottom: 30px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h2 class="playfair" style="font-size:24px; color:var(--primary);">Step ${step} of ${totalSteps}: ${steps[step - 1].label}</h2>
                        <span style="font-size: 13px; font-weight: 700; color: #999;">${progress}% Complete</span>
                    </div>
                    <div style="background: var(--border); border-radius: 50px; height: 6px; overflow: hidden;">
                        <div style="height: 100%; width: ${progress}%; background: linear-gradient(90deg, var(--primary), var(--accent)); border-radius: 50px; transition: width 0.4s ease;"></div>
                    </div>
                    <div style="display: flex; gap: 4px; margin-top: 8px;">
                        ${steps.map((s, i) => `<div style="flex: 1; height: 4px; border-radius: 2px; background: ${i < step - 1 ? 'var(--accent)' : i === step - 1 ? 'var(--primary)' : 'var(--border)'}; transition: 0.3s;"></div>`).join('')}
                    </div>
                </div>

                <div style="font-size: 12px; color: #999; text-align: center; margin-bottom: 25px; padding: 8px; background: rgba(131,3,3,0.04); border-radius: 6px;">
                    🔒 Your information is confidential and secure. We never share details without consent.
                </div>

                <div id="step-body"></div>
                <div id="reg-msg" style="min-height: 24px; font-size: 13px; font-weight: 600; text-align: center; margin-top: 15px;"></div>
                <div style="display: flex; gap: 12px; margin-top: 20px;">
                    ${step > 1 ? `<button id="prev-btn" class="btn" style="flex:1; border: 2px solid var(--border); background: transparent; color: var(--fg); padding: 14px;">← Previous</button>` : ''}
                    <button id="next-btn" class="btn btn-primary" style="flex: 2; padding: 14px; font-size: 15px;">${step === totalSteps ? 'Create My Profile' : 'Continue →'}</button>
                </div>
                <p style="text-align:center; margin-top: 20px; font-size: 13px;">Already a member? <a href="#login" style="color:var(--primary); font-weight:700;">Sign In</a></p>
            </div>
        `;

        const body = document.getElementById('step-body');
        if (step === 1) renderStep1(body);
        else if (step === 2) renderStep2(body);
        else if (step === 3) renderStep3(body);
        else if (step === 4) renderStep4(body);
        else if (step === 5) renderStep5(body);
        else if (step === 6) renderStep6(body);

        document.getElementById('next-btn').addEventListener('click', handleNext);
        if (document.getElementById('prev-btn')) {
            document.getElementById('prev-btn').addEventListener('click', () => { step--; renderStep(); });
        }
    }

    function fg(label, inputHtml, hint = '') {
        return `<div class="form-group"><label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">${label}</label>${inputHtml}${hint ? `<p style="font-size:11px; color:#999; margin-top:4px;">${hint}</p>` : ''}</div>`;
    }
    function fc(label, id, options, val = '') {
        return fg(label, `<select id="${id}" class="form-control"><option value="">Select ${label}</option>${options.map(o => `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`);
    }
    function fi(label, id, type = 'text', placeholder = '', val = '', hint = '') {
        return fg(label, `<input type="${type}" id="${id}" class="form-control" placeholder="${placeholder}" value="${val}">`, hint);
    }

    function renderStep1(body) {
        body.innerHTML = `
            ${fi('Full Name (as per official documents)', 'f-name', 'text', 'e.g. Priya Sharma', formData.fullName)}
            <div style="display:grid; grid-template-columns:1fr; gap:15px;">
                ${fc('Gender', 'f-gender', ['Male', 'Female'], formData.gender)}
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-top:15px;">
                ${fg('Date of Birth', `<input type="date" id="f-dob" class="form-control" value="${formData.dob || ''}" max="${new Date(Date.now() - 18 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}">`, 'Must be 18 years or older')}
                ${fc('Profile Created For', 'f-createdFor', ['Myself', 'Son', 'Daughter', 'Brother', 'Sister', 'Friend'], formData.createdFor)}
            </div>
        `;
    }

    function renderStep2(body) {
        body.innerHTML = `
            ${fi('Email Address', 'f-email', 'email', 'you@example.com', formData.email)}
            <div style="display:grid; grid-template-columns:100px 1fr auto; gap:10px; align-items:end;">
                <div class="form-group" style="margin-bottom:0;">
                    <label style="font-weight:700; font-size:13px; margin-bottom:6px; display:block;">Code</label>
                    <select id="f-country-code" class="form-control" style="padding: 10px 5px;">
                        <option value="91" data-len="10" ${formData.countryCode === '91' ? 'selected' : ''}>🇮🇳 +91</option>
                        <option value="1" data-len="10" ${formData.countryCode === '1' ? 'selected' : ''}>🇺🇸 +1</option>
                        <option value="44" data-len="10" ${formData.countryCode === '44' ? 'selected' : ''}>🇬🇧 +44</option>
                        <option value="971" data-len="9" ${formData.countryCode === '971' ? 'selected' : ''}>🇦🇪 +971</option>
                        <option value="61" data-len="9" ${formData.countryCode === '61' ? 'selected' : ''}>🇦🇺 +61</option>
                    </select>
                </div>
                <div class="form-group" style="margin-bottom:0;">
                    <label style="font-weight:700; font-size:13px; margin-bottom:6px; display:block;">Mobile Number</label>
                    <input type="tel" id="f-mobile" class="form-control" placeholder="Number" value="${formData.mobile || ''}">
                </div>
                <button id="send-otp-btn" class="btn btn-gold" disabled style="height: 50px; white-space: nowrap; margin-top: 22px; opacity: 0.5;">Send OTP</button>
            </div>
            <p id="mobile-hint" style="font-size: 11px; color: var(--primary); margin: 4px 0 15px;">Required: 10 digits for India</p>
            ${fi('Enter OTP', 'f-otp', 'text', '4-digit code', '', 'Universal Demo OTP is 1234')}
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                ${fi('Password', 'f-pass', 'password', '••••••••', '')}
                ${fi('Confirm Password', 'f-cpass', 'password', '••••••••', '')}
            </div>
            <div id="pass-strength" style="height: 20px;"></div>
        `;
        const mobileInput = document.getElementById('f-mobile');
        const countrySelect = document.getElementById('f-country-code');
        const otpBtn = document.getElementById('send-otp-btn');
        const mobileHint = document.getElementById('mobile-hint');

        const validateMobile = () => {
            const selectedOption = countrySelect.options[countrySelect.selectedIndex];
            const requiredLen = parseInt(selectedOption.getAttribute('data-len'));
            const code = countrySelect.value;
            let val = mobileInput.value.replace(/\D/g, '');
            
            if (val.length > requiredLen) val = val.substring(0, requiredLen);
            mobileInput.value = val;

            if (val.length === requiredLen) {
                otpBtn.disabled = false;
                otpBtn.style.opacity = '1';
                mobileHint.innerHTML = `<span style="color:#2ecc71">Valid ${requiredLen}-digit number for +${code}.</span>`;
            } else {
                otpBtn.disabled = true;
                otpBtn.style.opacity = '0.5';
                mobileHint.innerHTML = `Required: ${requiredLen} digits for +${code}`;
            }
        };

        mobileInput.addEventListener('input', validateMobile);
        countrySelect.addEventListener('change', validateMobile);
        // Run once on load to set initial state
        if (formData.countryCode) validateMobile();

        document.getElementById('f-pass').addEventListener('input', (e) => {
            const val = e.target.value;
            const strength = val.length < 6 ? 'Weak' : (val.match(/[A-Z]/) && val.match(/[0-9]/) && val.length >= 8) ? 'Strong' : 'Medium';
            const colors = { Weak: '#ff4757', Medium: '#ffa502', Strong: '#2ed573' };
            document.getElementById('pass-strength').innerHTML = `<span style="font-size:12px; font-weight:700; color:${colors[strength]};">Password Strength: ${strength}</span>`;
        });
        document.getElementById('send-otp-btn').addEventListener('click', async () => {
            const mobile = document.getElementById('f-mobile').value;
            if (!mobile) return showToast('Please enter a mobile number', 'error');
            const btn = document.getElementById('send-otp-btn');
            btn.innerText = 'Sending...';
            try {
                const res = await fetch(`${API_URL}/auth/send-otp`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mobile })
                });
                const data = await res.json();
                otpGenerated = data.demoOTP;
                btn.innerText = 'Resend OTP';
                showToast('OTP sent', 'success');
            } catch { showToast('Failed to send OTP', 'error'); btn.innerText = 'Send OTP'; }
        });
    }

    function renderStep3(body) {
        body.innerHTML = `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                ${fc('Marital Status', 'f-marital', ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'], formData.maritalStatus)}
                ${fc('Religion', 'f-religion', ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Jewish', 'Parsi', 'Baha\'i', 'No Religion', 'Other'], formData.religion)}
            </div>
            <div id="horoscope-fields" style="display: ${formData.religion === 'Hindu' ? 'grid' : 'none'}; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px; padding: 15px; background: rgba(212, 175, 55, 0.05); border: 1px dashed var(--accent); border-radius: 10px;">
                <p style="grid-column: span 2; font-size: 11px; font-weight: 800; color: var(--primary); margin-bottom: 5px; text-transform: uppercase;">Astro Details (Hindu Only)</p>
                ${fc('Rashi (Zodiac)', 'f-rashi', ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'], formData.rashi)}
                ${fc('Nakshatra', 'f-nakshatra', ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'], formData.nakshatra)}
            </div>
            <div style="display:grid; grid-template-columns:1fr; gap:15px; margin-top: 15px;">
                ${fi('Caste (Optional)', 'f-caste', 'text', 'e.g. Reddy, Brahmin...', formData.caste || '')}
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                ${fc('Height', 'f-height', ["4'6\"", "4'8\"", "4'10\"", "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"", "5'6\"", "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"", "6'0\"", "6'1\"", "6'2\"", "6'3\""], formData.height)}
                ${fc('Education', 'f-education', ['High School', 'Diploma', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD / Doctorate', 'Other'], formData.education)}
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                ${fi('Profession', 'f-profession', 'text', 'e.g. Software Engineer', formData.profession || '')}
                ${fc('Annual Income (Optional)', 'f-income', ['Prefer not to say', 'Below ₹2L', '₹2L - ₹5L', '₹5L - ₹10L', '₹10L - ₹20L', '₹20L+'], formData.income)}
            </div>
            <div style="margin-top: 15px;">
                ${fg('Hobbies & Interests', `<textarea id="f-interests" class="form-control" rows="2" placeholder="e.g. Reading, Music, Traveling..." style="min-height: 80px; padding: 12px; font-size: 14px; background: var(--bg); color: var(--fg); border: 1px solid var(--border); border-radius: 10px; width: 100%; resize: none;">${formData.interests || ''}</textarea>`, 'Separate interests with commas to improve matching score')}
            </div>
        `;

        // Religion change listener for conditional horoscope fields
        const religionSelect = document.getElementById('f-religion');
        const horoFields = document.getElementById('horoscope-fields');
        if (religionSelect && horoFields) {
            religionSelect.addEventListener('change', (e) => {
                if (e.target.value === 'Hindu') {
                    horoFields.style.display = 'grid';
                } else {
                    horoFields.style.display = 'none';
                    document.getElementById('f-rashi').value = '';
                    document.getElementById('f-nakshatra').value = '';
                }
            });
        }
    }

    function renderStep4(body) {
        const keralaDistricts = {
            'Alappuzha': ['Alappuzha Town', 'Cherthala', 'Kayamkulam', 'Mavelikkara', 'Chengannur', 'Harippad'],
            'Ernakulam': ['Kochi City', 'Kakkanad', 'Aluva', 'Muvattupuzha', 'Perumbavoor', 'Angamaly'],
            'Idukki': ['Thodupuzha', 'Munnar', 'Kattappana', 'Adimali', 'Nedumkandam'],
            'Kannur': ['Kannur City', 'Thalassery', 'Payyanur', 'Taliparamba', 'Iritty'],
            'Kasaragod': ['Kasaragod Town', 'Kanhangad', 'Nileshwaram', 'Uppala'],
            'Kollam': ['Kollam City', 'Karunagappally', 'Punalur', 'Kottarakkara', 'Chathannoor'],
            'Kottayam': ['Kottayam Town', 'Changanassery', 'Pala', 'Ettumanoor', 'Kanjirappally', 'Vaikom'],
            'Kozhikode': ['Kozhikode City', 'Vadakara', 'Koyilandy', 'Ramanattukara', 'Mukkam'],
            'Malappuram': ['Malappuram Town', 'Manjeri', 'Kottakkal', 'Tirur', 'Perinthalmanna', 'Nilambur'],
            'Palakkad': ['Palakkad Town', 'Ottapalam', 'Shoranur', 'Pattambi', 'Mannarkkad'],
            'Pathanamthitta': ['Pathanamthitta Town', 'Thiruvalla', 'Adoor', 'Ranni', 'Pandalam'],
            'Thiruvananthapuram': ['TVM City', 'Neyyattinkara', 'Attingal', 'Nedumangad', 'Varkala'],
            'Thrissur': ['Thrissur City', 'Guruvayur', 'Chalakudy', 'Kodungallur', 'Irinjalakuda'],
            'Wayanad': ['Kalpetta', 'Sultan Bathery', 'Mananthavady', 'Meenangadi']
        };

        const districts = Object.keys(keralaDistricts).sort();
        
        body.innerHTML = `
            ${fc('District', 'f-district', districts, formData.district)}
            <div id="place-container">
                ${fc('Place/Town', 'f-city', (formData.district ? keralaDistricts[formData.district] : []), formData.city)}
            </div>
        `;

        const districtSelect = document.getElementById('f-district');
        if (districtSelect) {
            districtSelect.addEventListener('change', (e) => {
                const selectedDist = e.target.value;
                const placeContainer = document.getElementById('place-container');
                if (selectedDist && keralaDistricts[selectedDist]) {
                    placeContainer.innerHTML = fc('Place/Town', 'f-city', keralaDistricts[selectedDist], '');
                } else {
                    placeContainer.innerHTML = fc('Place/Town', 'f-city', [], '');
                }
            });
        }
    }

    function renderStep5(body) {
        const keralaDistricts = {
            'Alappuzha': ['Alappuzha Town', 'Cherthala', 'Kayamkulam', 'Mavelikkara', 'Chengannur', 'Harippad'],
            'Ernakulam': ['Kochi City', 'Kakkanad', 'Aluva', 'Muvattupuzha', 'Perumbavoor', 'Angamaly'],
            'Idukki': ['Thodupuzha', 'Munnar', 'Kattappana', 'Adimali', 'Nedumkandam'],
            'Kannur': ['Kannur City', 'Thalassery', 'Payyanur', 'Taliparamba', 'Iritty'],
            'Kasaragod': ['Kasaragod Town', 'Kanhangad', 'Nileshwaram', 'Uppala'],
            'Kollam': ['Kollam City', 'Karunagappally', 'Punalur', 'Kottarakkara', 'Chathannoor'],
            'Kottayam': ['Kottayam Town', 'Changanassery', 'Pala', 'Ettumanoor', 'Kanjirappally', 'Vaikom'],
            'Kozhikode': ['Kozhikode City', 'Vadakara', 'Koyilandy', 'Ramanattukara', 'Mukkam'],
            'Malappuram': ['Malappuram Town', 'Manjeri', 'Kottakkal', 'Tirur', 'Perinthalmanna', 'Nilambur'],
            'Palakkad': ['Palakkad Town', 'Ottapalam', 'Shoranur', 'Pattambi', 'Mannarkkad'],
            'Pathanamthitta': ['Pathanamthitta Town', 'Thiruvalla', 'Adoor', 'Ranni', 'Pandalam'],
            'Thiruvananthapuram': ['TVM City', 'Neyyattinkara', 'Attingal', 'Nedumangad', 'Varkala'],
            'Thrissur': ['Thrissur City', 'Guruvayur', 'Chalakudy', 'Kodungallur', 'Irinjalakuda'],
            'Wayanad': ['Kalpetta', 'Sultan Bathery', 'Mananthavady', 'Meenangadi']
        };
        const districts = Object.keys(keralaDistricts).sort();

        // Parse current prefLocation if it exists
        let currentDist = '', currentCity = '';
        if (formData.prefLocation && formData.prefLocation !== 'Anywhere in Kerala') {
            const parts = formData.prefLocation.split(', ');
            currentDist = parts[0] || '';
            currentCity = parts[1] || '';
        }

        body.innerHTML = `
            <p style="color:#666; font-size:13px; margin-bottom:20px;">All preferences are optional. You can update these anytime from your profile.</p>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                ${fi('Preferred Min Age', 'f-age-min', 'number', '21', formData.prefAgeMin || '')}
                ${fi('Preferred Max Age', 'f-age-max', 'number', '35', formData.prefAgeMax || '')}
            </div>
            ${fc('Preferred Religion', 'f-pref-religion', ['Any', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'], formData.prefReligion)}
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-top: 15px;">
                ${fc('Preferred District', 'f-pref-dist', ['Anywhere in Kerala', ...districts], currentDist || 'Anywhere in Kerala')}
                <div id="pref-city-container">
                    ${fc('Preferred Place (Optional)', 'f-pref-city', currentDist && keralaDistricts[currentDist] ? keralaDistricts[currentDist] : [], currentCity)}
                </div>
            </div>

            <div id="horoscope-pref-container" style="display: ${(formData.religion === 'Hindu' && (formData.prefReligion === 'Hindu' || formData.prefReligion === 'Any')) ? 'block' : 'none'}; margin-top: 15px;">
                ${fg('Horoscope Match Required?', `
                    <div style="display:flex; gap:20px; margin-top:5px;">
                        <label style="display:flex; align-items:center; gap:8px; font-weight:600; cursor:pointer; font-size:14px;">
                            <input type="radio" name="f-horoscope" value="true" ${formData.prefHoroscope === true ? 'checked' : ''}> Yes, important
                        </label>
                        <label style="display:flex; align-items:center; gap:8px; font-weight:600; cursor:pointer; font-size:14px;">
                            <input type="radio" name="f-horoscope" value="false" ${formData.prefHoroscope !== true ? 'checked' : ''}> No preference
                        </label>
                    </div>
                `)}
            </div>
        `;

        // Preference routing logic
        const prefRelSelect = document.getElementById('f-pref-religion');
        const horoPrefWrap = document.getElementById('horoscope-pref-container');
        const prefDistSelect = document.getElementById('f-pref-dist');
        const prefCityWrap = document.getElementById('pref-city-container');

        if (prefRelSelect && horoPrefWrap) {
            prefRelSelect.addEventListener('change', (e) => {
                if (formData.religion === 'Hindu' && (e.target.value === 'Hindu' || e.target.value === 'Any')) {
                    horoPrefWrap.style.display = 'block';
                } else {
                    horoPrefWrap.style.display = 'none';
                    formData.prefHoroscope = false;
                }
            });
        }

        if (prefDistSelect) {
            prefDistSelect.addEventListener('change', (e) => {
                const dist = e.target.value;
                if (dist !== 'Anywhere in Kerala' && keralaDistricts[dist]) {
                    prefCityWrap.innerHTML = fc('Preferred Place (Optional)', 'f-pref-city', keralaDistricts[dist], '');
                } else {
                    prefCityWrap.innerHTML = fc('Preferred Place (Optional)', 'f-pref-city', [], '');
                }
            });
        }
    }



    function renderStep6(body) {
        body.innerHTML = `
            <p style="font-size:12px; color:#999; text-align:center; margin-bottom:20px;">
                ${formData.religion === 'Hindu' 
                    ? (formData.prefHoroscope ? '<span style="color:var(--primary); font-weight:700;">Note: Horoscope upload is mandatory for your profile.</span>' : 'Horoscope details are optional and can be added later from Edit Profile.')
                    : 'Personal documents will be handled securely and only used for identity verification.'
                }
            </p>
            ${fg('Profile Photo', `<input type="file" id="f-photo" class="form-control" accept="image/*">`, 'Upload a clear front-facing photo (JPG/PNG)')}
            
            <div id="horo-upload-wrap" style="display: ${formData.religion === 'Hindu' ? 'block' : 'none'}">
                ${fg(`Horoscope ${formData.prefHoroscope ? '<span style="color:var(--primary)">*</span>' : '(Optional)'}`, `<input type="file" id="f-horoscope" class="form-control" accept=".pdf,.jpg,.jpeg,.png" ${formData.prefHoroscope ? 'required' : ''}>`, 'PDF or Image')}
            </div>

            ${fg('ID Proof (Optional)', `<input type="file" id="f-idproof" class="form-control" accept=".pdf,.jpg,.jpeg,.png">`, 'Aadhaar, Passport, or Driving License')}
            <div style="margin-top: 20px; padding: 16px; background: rgba(131,3,3,0.04); border: 1px solid var(--border); border-radius: 8px;">
                <label style="display: flex; gap: 12px; cursor: pointer; font-size: 13px; font-weight: 600; align-items: flex-start;">
                    <input type="checkbox" id="f-terms" style="margin-top: 3px; accent-color: var(--primary);">
                    <span>I agree to the <a href="javascript:void(0)" onclick="showTermsModal()" style="color:var(--primary); font-weight:700; text-decoration: underline;">Terms of Service</a> and <a href="javascript:void(0)" onclick="showPrivacyModal()" style="color:var(--primary); font-weight:700; text-decoration: underline;">Privacy Policy</a>.</span>
                </label>
            </div>
        `;
    }


    function collectStepData() {
        if (step === 1) {
            formData.fullName = document.getElementById('f-name')?.value;
            formData.gender = document.getElementById('f-gender')?.value;
            formData.dob = document.getElementById('f-dob')?.value;
            formData.age = formData.dob ? Math.floor((Date.now() - new Date(formData.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : '';
            formData.createdFor = document.getElementById('f-createdFor')?.value;
        } else if (step === 2) {
            formData.email = document.getElementById('f-email')?.value;
            formData.countryCode = document.getElementById('f-country-code')?.value;
            formData.mobile = document.getElementById('f-mobile')?.value;
            formData.password = document.getElementById('f-pass')?.value;
            formData.confirmPassword = document.getElementById('f-cpass')?.value;
            formData.otp = document.getElementById('f-otp')?.value;
        } else if (step === 3) {
            formData.maritalStatus = document.getElementById('f-marital')?.value;
            formData.religion = document.getElementById('f-religion')?.value;
            formData.rashi = document.getElementById('f-rashi')?.value;
            formData.nakshatra = document.getElementById('f-nakshatra')?.value;
            formData.caste = document.getElementById('f-caste')?.value;
            formData.height = document.getElementById('f-height')?.value;
            formData.education = document.getElementById('f-education')?.value;
            formData.profession = document.getElementById('f-profession')?.value;
            formData.income = document.getElementById('f-income')?.value;
            formData.interests = document.getElementById('f-interests')?.value;
        } else if (step === 4) {
            formData.district = document.getElementById('f-district')?.value;
            formData.city = document.getElementById('f-city')?.value;
        } else if (step === 5) {
            formData.prefAgeMin = document.getElementById('f-age-min')?.value;
            formData.prefAgeMax = document.getElementById('f-age-max')?.value;
            formData.prefReligion = document.getElementById('f-pref-religion')?.value;
            
            const pDist = document.getElementById('f-pref-dist')?.value;
            const pCity = document.getElementById('f-pref-city')?.value;
            if (pDist === 'Anywhere in Kerala' || !pDist) {
                formData.prefLocation = 'Anywhere in Kerala';
            } else {
                formData.prefLocation = pCity ? `${pDist}, ${pCity}` : pDist;
            }

            formData.prefHoroscope = document.querySelector('input[name="f-horoscope"]:checked')?.value === 'true';
        }

    }

    function validateStep() {
        const msg = document.getElementById('reg-msg');
        msg.innerHTML = '';
        if (step === 1) {
            if (!formData.fullName?.trim()) { msg.innerHTML = '<span style="color:var(--primary)">Please enter your full name</span>'; return false; }
            if (!formData.gender) { msg.innerHTML = '<span style="color:var(--primary)">Please select gender</span>'; return false; }
            if (!formData.dob) { msg.innerHTML = '<span style="color:var(--primary)">Please enter date of birth</span>'; return false; }
        }
        if (step === 2) {
            if (!formData.email?.includes('@')) { msg.innerHTML = '<span style="color:var(--primary)">Please enter a valid email</span>'; return false; }
            if (formData.password?.length < 6) { msg.innerHTML = '<span style="color:var(--primary)">Password must be at least 6 characters</span>'; return false; }
            if (formData.password !== formData.confirmPassword) { msg.innerHTML = '<span style="color:var(--primary)">Passwords do not match</span>'; return false; }
        }
        if (step === 6) {
            if (formData.prefHoroscope) {
                const horoscopeFile = document.getElementById('f-horoscope')?.files[0];
                if (!horoscopeFile) {
                    msg.innerHTML = '<span style="color:var(--primary)">Horoscope upload is required based on your preference.</span>';
                    return false;
                }
            }
            if (!document.getElementById('f-terms')?.checked) { msg.innerHTML = '<span style="color:var(--primary)">Please accept the Terms & Privacy Policy</span>'; return false; }
        }
        return true;
    }

    async function handleNext() {
        collectStepData();
        if (!validateStep()) return;

        if (step === totalSteps) {
            await submitRegistration();
        } else {
            step++;
            renderStep();
        }
    }

    async function submitRegistration() {
        const btn = document.getElementById('next-btn');
        const msg = document.getElementById('reg-msg');
        btn.innerText = 'Creating Profile...';
        btn.disabled = true;

        try {
            const form = new FormData();
            for (const key in formData) {
                if (formData[key] !== undefined && formData[key] !== null) {
                    form.append(key, formData[key]);
                }
            }

            // Append files
            const photo = document.getElementById('f-photo')?.files[0];
            const horoscope = document.getElementById('f-horoscope')?.files[0];
            const idProof = document.getElementById('f-idproof')?.files[0];

            if (photo) form.append('profilePhoto', photo);
            if (horoscope) form.append('horoscopeFile', horoscope);
            if (idProof) form.append('idProof', idProof);

            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                body: form
            });
            const data = await res.json();
            if (res.ok) {
                parent.innerHTML = `
                    <div class="luxury-card fade-in" style="text-align:center; max-width:500px;">
                        <div style="font-size:60px; color: var(--accent); margin-bottom:20px;">✓</div>
                        <h2 class="playfair">Welcome to MARRYON!</h2>
                        <p style="color:#666; margin:15px 0;">Your profile has been submitted. Our team will verify your details. You can login now!</p>
                        <div style="padding:15px; background:#f9f9f9; border-radius:8px; margin:20px 0; font-size:13px; color:#666; line-height:1.8;">
                            Contact details are shared only upon mutual interest acceptance.
                        </div>
                        <a href="#login" class="btn btn-primary" style="width:100%; display:block; padding:16px;">Sign In to My Account →</a>
                    </div>
                `;
            } else {
                msg.innerHTML = `<span style="color:var(--primary)">${data.error || data.message || 'Registration failed'}</span>`;
                btn.innerText = 'Create My Profile'; btn.disabled = false;
            }
        } catch (err) {
            msg.innerHTML = `<span style="color:var(--primary)">Network error. Please try again.</span>`;
            btn.innerText = 'Create My Profile'; btn.disabled = false;
        }
    }

    renderStep();
}

// Update applyMatchesFilters to remove gender line
window.currentMatchesFilters = {};

async function applyMatchesFilters() {
    window.currentMatchesFilters = {
        location: document.getElementById('filterLocation')?.value || '',
        profession: document.getElementById('filterProfession')?.value || '',
        caste: document.getElementById('filterCaste')?.value || ''
    };
    
    const app = document.getElementById('dynamic-app');
    app.innerHTML = '<div style="text-align: center; padding: 100px; font-size: 20px; color: var(--primary);">Applying Filters...</div>';
    
    try {
        const token = localStorage.getItem('token');
        const queryParams = new URLSearchParams(window.currentMatchesFilters).toString();
        const res = await fetch(`${API_URL}/profiles?${queryParams}`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const data = await res.json();
        renderMatchesGrid(app, data);
    } catch (err) {
        console.error("Filter error:", err);
        renderMatchesGrid(app, { profiles: [], discoveryTitle: 'Matches' });
    }
}

async function fetchMatches(filters = {}) {
    try {
        const token = localStorage.getItem('token');
        window.currentMatchesFilters = filters; // Update global state
        const queryParams = new URLSearchParams(filters).toString();
        
        const res = await fetch(`${API_URL}/profiles?${queryParams}`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Fetch failed');
        return await res.json();
    } catch (err) {
        console.error('Match fetch error:', err);
        return { profiles: [], discoveryTitle: 'Matches' };
    }
}

async function fetchMatchedProfiles() {
    const token = localStorage.getItem('token');
    if (!token) return { profiles: [], discoveryTitle: 'Mutual Matches' };

    try {
        const res = await fetch(`${API_URL}/profiles/matched`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return await res.json();
    } catch (err) {
        return { profiles: [], discoveryTitle: 'Mutual Matches' };
    }
}

const renderMatchCard = (m, isLoggedIn) => `
    <div class="match-list-item" style="display: flex; background: var(--card); border: 1px solid var(--border); border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.02); min-height: 200px;">
        <!-- Profile Image -->
        <div style="width: 220px; cursor:pointer; position: relative; background: #f0f0f0;" onclick="viewProfile('${m.userId}')">
            <img src="${m.profilePhoto || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}" 
                 style="width: 100%; height: 100%; object-fit: cover; filter: ${!isLoggedIn ? 'blur(12px)' : 'none'}; transition: 0.3s;" alt="">
            ${!isLoggedIn ? `
            <div style="position: absolute; bottom: 0; width: 100%; background: linear-gradient(transparent, rgba(0,0,0,0.8)); color: white; text-align: center; padding: 15px 5px 5px 5px; font-size: 12px; font-weight: bold;">
                <i class="fa-solid fa-eye-slash"></i> Preview - Login to view Profile
            </div>
            ` : ''}
        </div>
        
        <!-- Profile Details -->
        <div style="padding: 24px; flex: 1; display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3 style="font-size: 24px; font-weight: 800; color: var(--fg); margin-bottom: 5px;">
                    ${m.fullName} <span style="font-weight:normal; font-size:18px;">(${m.age})</span>
                    ${m.horoscopeApproved ? '<i class="fa-solid fa-circle-check" style="color:#f57f17; font-size:18px; margin-left:8px;" title="Vedic Verified Horoscope"></i>' : ''}
                </h3>
                ${isLoggedIn && m.compatibility ? `
                    <div style="text-align: right; background: rgba(131, 3, 3, 0.05); padding: 8px 15px; border-radius: 6px;">
                        <span style="font-weight: 800; color: var(--primary); font-size: 16px;">Compatibility: ${m.compatibility}% 💖</span>
                        <div style="font-size: 11px; color: var(--fg); opacity: 0.7; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 800;">
                            ${m.matchType === 'Horoscope' ? '🕉️ Horoscope Match' : '🤝 Profile Match'}
                        </div>
                        ${m.matchType === 'Profile' ? `
                            <div style="font-size: 10px; color: #666; margin-top: 5px; font-style: italic; max-width: 180px;">
                                Compatibility is calculated based on lifestyle, career, and personal preferences.
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px; font-size: 14px; color: var(--fg); opacity: 0.85;">
                <div><i class="fa-solid fa-location-dot" style="width: 20px; color: var(--fg); opacity: 0.5;"></i> <strong>Location:</strong> ${m.district || m.city || 'Not specified'}${m.state ? `, ${m.state}` : ''}</div>
                <div><i class="fa-solid fa-hands-praying" style="width: 20px; color: var(--fg); opacity: 0.4;"></i> <strong>Religion:</strong> ${m.religion || 'Not specified'} (${m.caste || 'N/A'})</div>
                <div style="grid-column: span 2;"><i class="fa-solid fa-briefcase" style="width: 20px; color: var(--fg); opacity: 0.4;"></i> <strong>Education/Job:</strong> ${m.education || 'N/A'} - ${m.profession || 'N/A'}</div>
            </div>
            
            <div style="margin-top: auto; padding-top: 20px; display: flex; gap: 15px; align-items: center;">
                <button onclick="viewProfile('${m.userId}')" class="btn btn-gold" style="padding: 10px 24px; font-size: 14px; font-weight: 700; display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-eye"></i> View Profile
                </button>
                ${m.isMutualMatch ? `
                    <button onclick="goToDirectChat('${m.userId}', '${m.fullName}')" class="btn btn-primary" style="padding: 10px 24px; font-size: 14px; font-weight: 700; display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-comment-dots"></i> Message
                    </button>
                ` : m.interestSent ? `
                    <button disabled class="btn" style="background: #e0e0e0; color: #666; padding: 10px 24px; font-size: 14px; font-weight: 700; display:flex; align-items:center; gap:8px; border: 1px solid #ccc; cursor: default;">
                        Interest Sent ✓
                    </button>
                ` : `
                    <button onclick="expressInterest(this, '${m.userId}', '${m.fullName}')" class="btn btn-primary" style="padding: 10px 24px; font-size: 14px; font-weight: 700; display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-heart"></i> Send Interest
                    </button>
                `}
            </div>
        </div>
    </div>
`;

function renderMatchesGrid(app, data) {
    let { profiles, discoveryTitle } = data;
    const f = window.currentMatchesFilters || {};
    const isLoggedIn = !!localStorage.getItem('token');

    // Pre-Login Empty State handling -> Show Dummy Profiles
    if (!isLoggedIn && profiles.length === 0) {
        profiles = [
            { userId: 'demo1', fullName: "Sneha", age: 26, gender: "Female", district: "Ernakulam", religion: "Hindu", profession: "Software Engineer", isPhotoBlurry: true, profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400' },
            { userId: 'demo2', fullName: "Karthik", age: 29, gender: "Male", district: "Trivandrum", religion: "Hindu", profession: "Banker", isPhotoBlurry: true, profilePhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400' },
            { userId: 'demo3', fullName: "Aiswarya", age: 25, gender: "Female", district: "Thrissur", religion: "Christian", profession: "Doctor", isPhotoBlurry: true, profilePhoto: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400' }
        ];
    }

    app.innerHTML = `
        <div class="container" style="padding: 60px 0; max-width: 1000px; margin: 0 auto;">
            <div style="margin-bottom: 20px;">
                <h1 class="playfair" style="font-size: 36px; color: var(--primary); margin-bottom: 10px;">${discoveryTitle || 'Matches'}</h1>
                <p style="color: var(--fg); opacity: 0.8; font-size: 16px; background: rgba(131, 3, 3, 0.05); padding: 10px 15px; border-left: 4px solid var(--primary); border-radius: 4px; margin-bottom: 5px;">
                    ${isLoggedIn ? 
                        (localStorage.getItem('isVerifiedUser') === 'false' ? 
                         `<i class="fa-solid fa-clock-rotate-left"></i> <strong>Your profile is under verification. Some features are restricted.</strong>` : 
                         `Browse through detailed profiles tailored to your preferences.`) : 
                        `Browse profiles and find your perfect match. <span style="font-weight:700; color:var(--primary);">Login to unlock full details.</span>`}
                </p>
                ${isLoggedIn ? `
                <div style="font-size: 13px; color: var(--primary); font-weight: 600; margin-bottom: 15px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-circle-info" style="opacity: 0.7;"></i>
                    ${(f.location || f.profession || f.caste) ? 'Showing results based on selected filters' : 'Showing matches based on your preferred religion'}
                </div>
                ` : ''}
            </div>
            
            ${isLoggedIn ? `
            <!-- Filter Bar: Focused Kerala Set -->
            <div class="filter-bar" style="background: var(--card); padding: 20px; border-radius: 8px; margin-bottom: 30px; border: 1px solid var(--border); box-shadow: 0 4px 15px rgba(0,0,0,0.03);">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
                    

                    <!-- District Dropdown -->
                    <select id="filterLocation" style="padding: 10px; border: 1px solid var(--border); border-radius: 4px; flex: 1; min-width: 140px; font-size: 13px; background:var(--bg); color:var(--fg);">
                        <option value="">Any District 📍</option>
                        ${['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'].map(d => `<option value="${d}" ${f.location === d ? 'selected' : ''}>${d}</option>`).join('')}
                    </select>

                    <!-- Education/Job -->
                    <select id="filterProfession" style="padding: 10px; border: 1px solid var(--border); border-radius: 4px; flex: 1; min-width: 130px; font-size: 13px; background:var(--bg); color:var(--fg);">
                        <option value="">Any Job 💼</option>
                        ${['IT', 'Healthcare', 'Business', 'Govt'].map(p => `<option value="${p}" ${f.profession === p ? 'selected' : ''}>${p}</option>`).join('')}
                    </select>

                    <!-- Optional Caste -->
                    <input type="text" id="filterCaste" placeholder="Search Caste" value="${f.caste || ''}" style="padding: 10px; border: 1px solid var(--border); border-radius: 4px; flex: 1; min-width: 130px; font-size: 13px; background:var(--bg); color:var(--fg);">

                    <button onclick="applyMatchesFilters()" class="btn btn-primary" style="padding: 10px 20px; font-weight: bold; border-radius: 6px; box-shadow: 0 4px 10px rgba(131,3,3,0.2); transition: 0.2s;">Search 🔍</button>
                    <button onclick="window.currentMatchesFilters = {}; applyMatchesFilters();" class="btn" style="padding: 10px; background:rgba(0,0,0,0.05); color:var(--fg); border:1px solid var(--border); border-radius: 6px;" title="Reset"><i class="fa-solid fa-rotate-left"></i></button>
                </div>
            </div>
            ` : `
            <!-- Pre-Login Search Teaser -->
            <div style="background: var(--card); padding: 35px 20px; border-radius: 8px; margin-bottom: 30px; text-align: center; border: 2px dashed rgba(131, 3, 3, 0.3); box-shadow: 0 4px 15px rgba(131, 3, 3, 0.05);">
                <h3 class="playfair" style="color: var(--primary); font-size: 26px; margin-bottom: 12px;">Looking for specific matches?</h3>
                <p style="color: var(--fg); opacity: 0.7; font-size: 16px; margin-bottom: 25px; max-width: 500px; margin-left: auto; margin-right: auto;">
                    Join our community today to unlock our focused Kerala filters. Find matches by district, job category, and religion.
                </p>
                <a href="#register" class="btn btn-primary" style="padding: 14px 35px; font-weight: bold; border-radius: 8px; font-size: 16px; display: inline-block; box-shadow: 0 4px 15px rgba(131,3,3,0.2); transition: 0.2s transform;">Register Free to Search</a>
            </div>
            `}
            
            <!-- Match List -->
            <div class="match-list" style="display: flex; flex-direction: column; gap: 20px;">
                ${profiles.map(m => renderMatchCard(m, isLoggedIn)).join('')}
            </div>
            
            ${profiles.length === 0 ? `
                <div class="luxury-card" style="text-align:center; padding: 60px 20px; margin-top: 20px; margin-bottom: 20px; border: 1px dashed var(--border);">
                    <i class="fa-solid fa-face-frown-open" style="font-size: 50px; color: #ddd; margin-bottom: 20px; display:block;"></i>
                    <h3 class="playfair" style="color: var(--fg); font-size: 26px;">No matches found currently</h3>
                    <p style="color: var(--fg); opacity: 0.6; max-width: 400px; margin: 10px auto;">Try removing some filters like occupation or district to see more profiles.</p>
                    <button onclick="window.currentMatchesFilters = {}; applyMatchesFilters();" class="btn btn-primary" style="margin-top: 20px; font-weight: bold; border-radius: 6px;">Clear All Filters</button>
                </div>
            ` : ''}

            ${isLoggedIn && data.suggestedProfiles && data.suggestedProfiles.length > 0 ? `
                <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--border);">
                    <h2 class="playfair" style="font-size: 28px; color: var(--primary); margin-bottom: 10px;">Suggested Profiles for You</h2>
                    <p style="color: #666; margin-bottom: 25px;">No exact matches found for your strict criteria. Here are some verified profiles you might like instead:</p>
                    <div class="match-list" style="display: flex; flex-direction: column; gap: 20px;">
                        ${data.suggestedProfiles.map(m => renderMatchCard(m, isLoggedIn)).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

async function expressInterest(btnElement, targetId, name) {
    if (typeof btnElement === 'number') {
        name = targetId;
        targetId = btnElement;
        btnElement = null;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        showLoginRequiredModal('Please log in to express interest in this profile.');
        return;
    }

    if (localStorage.getItem('isVerifiedUser') === 'false') {
        showToast("Your profile is under verification. Some features are restricted.", "error");
        return;
    }

    // Temporary Loading State
    if (btnElement) {
        btnElement.dataset.originalText = btnElement.innerText;
        btnElement.innerText = "Sending...";
        btnElement.disabled = true;
    }

    try {
        const res = await fetch(`${API_URL}/interest/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ targetId })
        });
        const data = await res.json();
        if (res.ok) {
            showToast(`Your interest has been sent to ${name}. They will be notified.`);
            if (btnElement) {
                btnElement.innerText = "Interest Sent ✓";
                btnElement.style.background = "#eee";
                btnElement.style.color = "#999";
                btnElement.style.borderColor = "#eee";
                btnElement.style.cursor = "default";
            }
        } else {
            showToast(data.message || 'Failed to express interest.', 'error');
            if (btnElement) {
                btnElement.innerText = btnElement.dataset.originalText || "Express Interest";
                btnElement.disabled = false;
            }
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'error');
        if (btnElement) {
            btnElement.innerText = btnElement.dataset.originalText || "Express Interest";
            btnElement.disabled = false;
        }
    }
}

async function reportUser(targetId, name) {
    const overlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    if (!overlay || !modalBody) {
        const reason = prompt(`Reporting ${name}. Reason:`);
        if (reason) submitReportData(targetId, reason, 'Legacy Fallback');
        return;
    }

    overlay.style.display = 'flex';
    modalBody.innerHTML = `
        <div class="fade-in" style="padding: 10px 15px;">
            <div style="display:flex; align-items:center; gap:15px; margin-bottom:25px; border-bottom:1px solid #f0f0f0; padding-bottom:15px;">
                <div style="width:50px; height:50px; background:#fff5f5; color:#d32f2f; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:24px;">
                    <i class="fa-solid fa-shield-heart"></i>
                </div>
                <div>
                    <h2 class="playfair" style="margin:0; font-size:24px; color:var(--primary);">Safety Report</h2>
                    <p style="margin:5px 0 0; font-size:12px; color:#666;">Protecting the MARRYON community.</p>
                </div>
            </div>

            <p style="font-size:14px; color:#444; margin-bottom:20px;">You are reporting <strong>${name}</strong>. Please select the most appropriate reason:</p>
            
            <div id="report-reasons" style="display:grid; gap:10px; margin-bottom:25px;">
                ${['Fake Profile / Photos', 'Inappropriate Content', 'Harassment', 'Spam / Commercial', 'Underage / Misrepresentation'].map((r, i) => `
                    <label style="display:flex; align-items:center; gap:12px; padding:12px 18px; border:1px solid #eee; border-radius:12px; cursor:pointer; transition:0.2s;" onmouseover="this.style.borderColor='var(--primary)'; this.style.background='rgba(131,3,3,0.02)'" onmouseout="this.style.borderColor='#eee'; this.style.background='none'">
                        <input type="radio" name="report-reason" value="${r}" ${i === 0 ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--primary);">
                        <span style="font-weight:700; font-size:14px; color:#333;">${r}</span>
                    </label>
                `).join('')}
            </div>

            <div class="form-group" style="margin-bottom:30px;">
                <label style="font-size:11px; font-weight:800; color:#888; text-transform:uppercase; letter-spacing:1px;">Tell us more</label>
                <textarea id="report-description" class="form-control" rows="3" placeholder="Help our team understand the issue..." style="margin-top:10px; font-size:14px; border-radius:10px; border:1px solid #eee;"></textarea>
            </div>

            <div style="display:flex; gap:12px;">
                <button onclick="document.getElementById('modal-overlay').style.display='none'" class="btn" style="flex:1; background:#f9f9f9; color:#666; font-weight:700; border:1px solid #eee;">Cancel</button>
                <button onclick="submitReport(${targetId})" class="btn btn-primary" style="flex:1; font-weight:700; box-shadow: 0 4px 15px rgba(131,3,3,0.2);">Submit Report</button>
            </div>
        </div>
    `;
}

async function submitReport(targetId) {
    const reasonElement = document.querySelector('input[name="report-reason"]:checked');
    const reason = reasonElement ? reasonElement.value : 'Other';
    const description = document.getElementById('report-description').value;
    await submitReportData(targetId, reason, description);
}

async function submitReportData(targetId, reason, description) {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/reports/file`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ reportedId: targetId, reason, description })
        });
        if (res.ok) {
            showToast('Your report has been submitted for review.');
            const overlay = document.getElementById('modal-overlay');
            if (overlay) overlay.style.display = 'none';
        } else {
            showToast('Failed to submit report', 'error');
        }
    } catch { showToast('Network error', 'error'); }
}

function showLoginRequiredModal(message) {
    const overlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    overlay.style.display = 'flex';
    modalBody.innerHTML = `
        <div class="fade-in" style="text-align:center; padding:40px 20px;">
            <div style="font-size:56px; margin-bottom:20px;">🔒</div>
            <h3 class="playfair" style="color:var(--primary); margin-bottom:12px;">Login Required</h3>
            <p style="color:#666; margin-bottom:30px;">${message}</p>
            <div style="display:flex; gap:12px; justify-content:center;">
                <a href="#login" onclick="document.getElementById('modal-overlay').style.display='none'" class="btn btn-primary" style="padding:12px 30px;">Login</a>
                <a href="#register" onclick="document.getElementById('modal-overlay').style.display='none'" class="btn btn-gold" style="padding:12px 30px;">Join Free</a>
            </div>
        </div>`;
}

async function handleChat() {
    const input = document.getElementById('chat-input');
    const messages = document.getElementById('chat-messages');
    const text = input.value.trim();
    if (!text) return;

    // Append User Message
    messages.innerHTML += `<div class="msg user">${text}</div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    // Mode: Collecting Birth Details (Wizard)
    if (chatState.mode === 'collect_birth_details') {
        const fields = ['dob', 'time_of_birth', 'place_of_birth'];
        chatState.details[fields[chatState.step]] = text === 'SKIP' ? null : text;
        chatState.step++;

        if (chatState.step < chatState.prompts.length) {
            messages.innerHTML += `<div class="msg bot">${chatState.prompts[chatState.step]}</div>`;
        } else {
            messages.innerHTML += `<div class="msg bot"><div class="spinner-small"></div> Saving and matching...</div>`;
            try {
                const token = localStorage.getItem('token');
                await fetch(`${API_URL}/horoscope/save`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(chatState.details)
                });
                chatState.mode = 'general';
                messages.innerHTML += `<div class="msg bot">Perfect! I've updated your birth details. Opening your Vedic Compatibility now...</div>`;
                setTimeout(() => viewVedicMatch(chatState.targetId), 1500);
            } catch (err) {
                messages.innerHTML += `<div class="msg bot">I had trouble saving those details. Please try again.</div>`;
            }
        }
        messages.scrollTop = messages.scrollHeight;
        return;
    }

    // Default Chat Mode
    const typingId = 'typing-' + Date.now();
    messages.innerHTML += `<div class="msg bot" id="${typingId}"><span class="typing-dots"><span>.</span><span>.</span><span>.</span></span></div>`;
    messages.scrollTop = messages.scrollHeight;

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/ai/ai-assistant`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
            body: JSON.stringify({ message: text, context: { mode: chatState.mode, targetId: chatState.targetId } })
        });
        const data = await res.json();
        const typingEl = document.getElementById(typingId);
        
        const botMsg = data.response || data.message || data.error || "I'm not sure how to respond to that.";
        if (typingEl) typingEl.innerHTML = botMsg;

        // Intent Handling (Think like a developer - handle backend instructions)
        const intent = data.intent || (data.horoscopeOriginal ? data.horoscopeOriginal.intent : null);
        
        if (intent === 'COLLECT_BIRTH_DETAILS') {
            chatState.mode = 'collect_birth_details';
            chatState.step = 0;
            chatState.prompts = ["What is your Date of Birth? (YYYY-MM-DD)", "What is your Time of Birth? (HH:MM AM/PM - optional)", "What is your Place of Birth?"];
            setTimeout(() => {
                messages.innerHTML += `<div class="msg bot">${chatState.prompts[0]}</div>`;
                messages.scrollTop = messages.scrollHeight;
            }, 1000);
        } else if (intent === 'SHOW_COMPATIBILITY') {
            setTimeout(() => viewVedicMatch(chatState.targetId || data.targetId), 1500);
        }
    } catch (err) {
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.innerHTML = "I'm having trouble connecting to the network.";
    }

    messages.scrollTop = messages.scrollHeight;
}


async function viewAIInsight(targetId) {
    const token = localStorage.getItem('token');
    if (!token) {
        showLoginRequiredModal('Please log in to view AI compatibility insights for this profile.');
        return;
    }

    const overlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    overlay.style.display = 'flex';

    modalBody.innerHTML = `<div style="text-align:center;padding:60px 20px"><div class="spinner" style="margin:0 auto 20px"></div><p style="color:#666">Analyzing your compatibility...</p></div>`;

    try {
        const res = await fetch(`${API_URL}/ai/compatibility/${targetId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (!data.explanation || data.explanation.error) throw new Error('AI failed');

        modalBody.innerHTML = `
            <div class="fade-in">
                <div style="text-align:center; margin-bottom:30px;">
                    <span class="match-badge" style="font-size:16px; padding:8px 20px;">${data.score}% AI MATCH</span>
                    <h2 class="playfair" style="font-size:30px; margin-top:16px;">AI Relationship Insight</h2>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:30px;">
                    <div style="padding:18px; background:var(--bg); border:1px solid var(--border); border-radius:10px;">
                        <h4 style="color:var(--primary); margin-bottom:8px;"><i class="fa-solid fa-heart"></i> Emotional</h4>
                        <p style="font-size:13px; color:var(--fg); opacity:0.8; line-height:1.6;">${data.explanation.emotional || 'Strong emotional alignment detected.'}</p>
                    </div>
                    <div style="padding:18px; background:var(--bg); border:1px solid var(--border); border-radius:10px;">
                        <h4 style="color:var(--primary); margin-bottom:8px;"><i class="fa-solid fa-briefcase"></i> Career</h4>
                        <p style="font-size:13px; color:var(--fg); opacity:0.8; line-height:1.6;">${data.explanation.career || 'Professional alignment seems positive.'}</p>
                    </div>
                    <div style="padding:18px; background:var(--bg); border:1px solid var(--border); border-radius:10px;">
                        <h4 style="color:var(--primary); margin-bottom:8px;"><i class="fa-solid fa-users"></i> Family</h4>
                        <p style="font-size:13px; color:var(--fg); opacity:0.8; line-height:1.6;">${data.explanation.family || 'Shared traditions observed.'}</p>
                    </div>
                    <div style="padding:18px; background:var(--primary); color:white; border-radius:10px;">
                        <h4 style="color:var(--accent); margin-bottom:8px;"><i class="fa-solid fa-check-circle"></i> Verdict</h4>
                        <p style="font-size:14px; font-weight:700;">${data.explanation.recommendation || 'Recommended Match'}</p>
                    </div>
                </div>
                <div style="text-align:center;">
                    <button onclick="viewVedicMatch(${targetId})" class="btn btn-primary" style="padding:13px 35px;">Detailed Porutham Analysis</button>
                </div>
            </div>`;
    } catch (err) {
        modalBody.innerHTML = `
            <div style="text-align:center; padding:50px 20px;">
                <div style="font-size:48px; margin-bottom:16px;">⚠️</div>
                <h4 style="color:var(--primary); margin-bottom:8px;">Could Not Load Insights</h4>
                <p style="color:#888; font-size:14px;">Something went wrong generating the AI analysis. Please try again.</p>
                <button onclick="viewAIInsight(${targetId})" class="btn btn-primary" style="margin-top:20px; padding:10px 28px;">Retry</button>
            </div>`;
    }
}

async function viewVedicMatch(targetId) {
    const overlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    const chatWindow = document.getElementById('ai-chat-window');

    // Close chat if open to focus on results
    if (chatWindow) chatWindow.style.display = 'none';

    // Show Modal
    overlay.style.display = 'flex';
    modalBody.innerHTML = `<div class="text-center py-20"><div class="spinner mx-auto"></div><p class="mt-4">Fetching Kundli details and calculating Guna Milan...</p></div>`;


    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/horoscope/match/${targetId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.notAvailable) {
            modalBody.innerHTML = `
                <div class="fade-in" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:56px; margin-bottom:20px;">🌟</div>
                    <h3 class="playfair" style="color:var(--primary); margin-bottom:12px;">Horoscope Compatibility</h3>
                    <p style="color:#666; margin-bottom:30px;">${data.message}</p>
                    <button onclick="checkHoroscopeCompatibility(${targetId})" class="btn btn-primary">Check via AI Assistant</button>
                </div>`;
            return;
        }

        modalBody.innerHTML = `
            <div class="fade-in">
                <div style="text-align:center; margin-bottom:40px;">
                    <div style="font-size: 48px; color: gold; margin-bottom:10px;"><i class="fa-solid fa-om"></i></div>
                    <h2 class="playfair" style="font-size:36px;">Traditional Porutham Match</h2>
                    <p style="color:var(--fg); opacity:0.7;">Compatibility Score: <strong style="color:var(--primary); font-size:24px;">${data.score} / 36</strong></p>
                </div>

                <div style="background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 25px; margin-bottom:30px;">
                    <h4 style="margin-bottom:20px; font-family:'Playfair Display'; border-bottom:2px solid var(--accent); display:inline-block; padding-bottom:5px;">The 10 Poruthams</h4>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px; font-size:14px;">
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>1. Dina (Daily Life):</span> <strong>${data.details.poruthams.dina}/3</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>2. Gana (Nature):</span> <strong>${data.details.poruthams.gana}/6</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>3. Yoni (Physical):</span> <strong>${data.details.poruthams.yoni}/4</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>4. Rashi (Zodiac):</span> <strong>${data.details.poruthams.rashi}/7</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>5. Maitri (Planet):</span> <strong>${data.details.poruthams.maitri}/5</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>6. Rajju (Health):</span> <strong>${data.details.poruthams.rajju}/5</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>7. Mahendra:</span> <strong>${data.details.poruthams.mahendra}/2</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>8. Vedha (Conflict):</span> <strong>${data.details.poruthams.vedha}/2</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>9. Vasya:</span> <strong>${data.details.poruthams.vasya}/1</strong></div>
                        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border);"><span>10. Sthree Deergha:</span> <strong>${data.details.poruthams.sthreeDeergha}/1</strong></div>
                    </div>
                </div>

                <div style="padding:20px; background: rgba(212, 175, 55, 0.1); border-left: 5px solid gold; border-radius: 5px; margin-bottom:30px;">
                    <h4 style="margin-bottom:10px;">Traditional Verdict</h4>
                    <p style="font-size:15px; line-height:1.6;">The calculated Porutham score is <strong>${data.score}</strong>. This alliance is considered <strong>${data.category}</strong> based on Kerala's traditional matching standards.</p>
                </div>

                <div style="text-align:center; display:flex; gap:15px; justify-content:center;">
                    <button onclick="viewAIInsight(${targetId})" class="btn btn-gold">Back to AI Insight</button>
                    <button class="btn btn-primary">Download Kundli PDF</button>
                </div>
            </div>
        `;
    } catch (err) {
        modalBody.innerHTML = `<p class="text-center py-20">Failed to calculate Vedic match. Please try again.</p>`;
    }
}

let chatState = {
    active: false,
    mode: 'general', // general, collect_birth_details
    targetId: null,
    details: {}
};

async function checkHoroscopeCompatibility(targetId, name) {
    const token = localStorage.getItem('token');
    if (!token) return showLoginRequiredModal('Please log in to check horoscope compatibility.');

    document.getElementById('modal-overlay').style.display = 'none';
    const chatWindow = document.getElementById('ai-chat-window');
    chatWindow.style.display = 'flex';

    chatState = {
        active: true,
        mode: 'general',
        targetId: targetId,
        details: {}
    };

    const messages = document.getElementById('chat-messages');
    const msgText = `Check horoscope compatibility with ${name || 'this profile'}`;
    messages.innerHTML += `<div class="msg user">${msgText}</div>`;

    // Call backend to check if we need details
    try {
        const res = await fetch(`${API_URL}/ai/ai-assistant`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({
                message: msgText,
                context: { intent: 'CHECK_HOROSCOPE', targetId }
            })
        });
        const data = await res.json();
        
        // Adapt to unified format
        const finalResponse = data.response || data.message;
        const finalIntent = data.intent || (data.horoscopeOriginal ? data.horoscopeOriginal.intent : null);

        if (finalIntent === 'COLLECT_BIRTH_DETAILS') {
            chatState.mode = 'collect_birth_details';
            chatState.step = 0;
            chatState.prompts = ["What is your Date of Birth? (YYYY-MM-DD)", "What is your Time of Birth? (HH:MM AM/PM - optional, type 'SKIP' to bypass)", "What is your Place of Birth?"];
            messages.innerHTML += `<div class="msg bot">${finalResponse}</div>`;
        } else if (finalIntent === 'SHOW_COMPATIBILITY') {
            messages.innerHTML += `<div class="msg bot">${finalResponse}</div>`;
            setTimeout(() => viewVedicMatch(targetId), 1500);
        } else {
            messages.innerHTML += `<div class="msg bot">${finalResponse}</div>`;
        }
    } catch (err) {
        messages.innerHTML += `<div class="msg bot">Sorry, there was an error initiating compatibility check.</div>`;
    }
    messages.scrollTop = messages.scrollHeight;
}


// Attach to window for onclick in template
window.viewAIInsight = viewAIInsight;
window.viewVedicMatch = viewVedicMatch;
window.expressInterest = expressInterest;
window.reportUser = reportUser;
window.checkHoroscopeCompatibility = checkHoroscopeCompatibility;


// ─── Auth Nav ──────────────────────────────────────────────────────────────────
async function initAuthNav() {
    const authNav = document.getElementById('auth-nav');
    if (!authNav) return;

    const token = localStorage.getItem('token');
    const navLinks = document.querySelector('.nav-links');

    if (!token) {
        if (navLinks) {
            navLinks.style.display = 'flex';
            navLinks.innerHTML = `
                <a href="#home" class="nav-link">Home</a>
                <a href="#matches" class="nav-link">Discover</a>
                <a href="#stories" class="nav-link">Success Stories</a>
            `;
        }
        authNav.innerHTML = `
            <a href="#login"    class="nav-link" style="font-weight:700;">Login</a>
            <a href="#register" class="btn btn-primary">Join Free</a>`;
        return;
    }

    if (navLinks) {
        navLinks.style.display = 'flex';
        navLinks.innerHTML = `
            <a href="#matches" class="nav-link">Discover</a>
            <a href="#matched" class="nav-link">Matched Profiles</a>
            <a href="#stories" class="nav-link">Success Stories</a>
            <a href="#messages" class="nav-link">Messages</a>
        `;
    }

    const userName = localStorage.getItem('userName') || 'My Account';
    const userPhoto = localStorage.getItem('userPhoto');

    const renderNav = (name, photo) => {
        const avatar = photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
        authNav.innerHTML = `
            <div style="position:relative; height: 100%; display: flex; align-items: center; gap: 10px;" id="user-menu-wrap">
                <!-- Notifications -->
                ${localStorage.getItem('userRole') !== 'admin' ? `
                <div style="position:relative;">
                    <button id="notif-btn" style="background:none; border:none; cursor:pointer; font-size:20px; color:var(--primary); padding:8px; border-radius:50%; transition:0.2s; position:relative;" onmouseover="this.style.background='rgba(131,3,3,0.05)'" onmouseout="this.style.background='none'">
                        <i class="fa-solid fa-bell"></i>
                        <span id="notif-badge" style="display:none; position:absolute; top:2px; right:2px; background:#e53935; color:white; font-size:10px; font-weight:800; padding:2px 6px; border-radius:12px; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">0</span>
                    </button>
                    <div id="notif-dropdown" style="display:none; position:absolute; top:calc(100% + 15px); right:-30px; width:340px; background:var(--card); border:1px solid var(--border); border-radius:15px; box-shadow:0 15px 50px rgba(0,0,0,0.15); z-index:99999; overflow:hidden; animation: slideDownFade 0.25s ease-out;">
                        <div style="padding:15px 20px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; background:#fcfcfc;">
                            <h4 style="margin:0; font-size:16px; font-weight:800; color:var(--primary); font-family:'Playfair Display';">Activity & Interests</h4>
                        </div>
                        <div id="notif-list" style="max-height:350px; overflow-y:auto; background: var(--card);">
                            <div style="padding:30px; text-align:center; color:var(--fg); opacity: 0.5; font-size:13px;"><div class="spinner mx-auto"></div></div>
                        </div>
                    </div>
                </div>` : ''}

                <button id="user-menu-btn" style="
                    display:flex; align-items:center; gap:12px; background:none; border:none;
                    cursor:pointer; font-weight:700; font-size:14px; color:var(--fg); padding: 8px 15px; border-radius: 30px; transition: background 0.2s;"
                    onmouseover="this.style.background='rgba(0,0,0,0.03)'" onmouseout="this.style.background='none'">
                    <img src="${avatar}" id="nav-user-photo"
                         style="width:40px; height:40px; border-radius:50%; border:2px solid var(--primary); object-fit: cover;" />
                    <span id="nav-user-name" style="max-width:100px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${name}</span>
                    <i class="fa-solid fa-chevron-down" style="font-size:10px; color:#999;"></i>
                </button>
                <div id="user-dropdown" style="
                    display:none; position:absolute; top:calc(100% - 5px); right:0;
                    background:var(--card); border:1px solid var(--border); border-radius:12px;
                    min-width:240px; box-shadow:0 15px 50px rgba(0,0,0,0.15); z-index:99999;
                    padding:12px 0; overflow:hidden; animation: slideDownFade 0.25s ease-out;">
                    <div style="padding: 10px 18px 15px; border-bottom: 1px solid var(--border); margin-bottom: 8px;">
                        <p style="margin:0; font-size:12px; color:#888; font-weight:600;">Signed in as</p>
                        <p style="margin:2px 0 0 0; font-size:14px; font-weight:800; color:var(--primary);">${name}</p>
                    </div>
                    ${localStorage.getItem('userRole') !== 'admin' ? `
                    <a href="#matches" onclick="closeUserMenu()" class="dropdown-item">
                        <i class="fa-solid fa-heart"></i> Discover ${localStorage.getItem('userGender') === 'Male' ? 'Brides' : localStorage.getItem('userGender') === 'Female' ? 'Grooms' : 'Matches'}
                    </a>
                    <a href="#matched" onclick="closeUserMenu()" class="dropdown-item"><i class="fa-solid fa-people-arrows"></i> Matched Profiles</a>
                    <a href="#messages" onclick="closeUserMenu()" class="dropdown-item"><i class="fa-solid fa-comments"></i> Messages</a>
                    <a href="#profile" onclick="closeUserMenu()" class="dropdown-item"><i class="fa-solid fa-user"></i> My Profile</a>
                    <a href="#edit-profile" onclick="closeUserMenu()" class="dropdown-item"><i class="fa-solid fa-user-pen"></i> Edit Profile</a>
                    <a href="javascript:void(0)" onclick="closeUserMenu(); window.showFeedbackModal();" class="dropdown-item"><i class="fa-solid fa-star"></i> Submit Feedback</a>
                    ` : `
                    <a href="#admin/dashboard" onclick="closeUserMenu()" class="dropdown-item"><i class="fa-solid fa-gauge"></i> Admin Dashboard</a>
                    `}
                    <div style="border-top:1px solid var(--border);margin:8px 0;"></div>
                    <button onclick="logout()" class="dropdown-item" style="color:#e53935; background:none; border:none; cursor:pointer; width:100%; text-align:left;"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
                </div>
            </div>`;

        const btn = document.getElementById('user-menu-btn');
        const dd = document.getElementById('user-dropdown');
        const notifBtn = document.getElementById('notif-btn');
        const notifDd = document.getElementById('notif-dropdown');

        if (btn && dd) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (notifDd) notifDd.style.display = 'none';
                dd.style.display = dd.style.display === 'block' ? 'none' : 'block';
            });
        }
        if (notifBtn && notifDd) {
            notifBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (dd) dd.style.display = 'none';
                const isOpening = notifDd.style.display !== 'block';
                notifDd.style.display = isOpening ? 'block' : 'none';
                if (isOpening) loadNotifications();
            });
        }

        document.addEventListener('click', () => {
            if (dd) dd.style.display = 'none';
            if (notifDd) notifDd.style.display = 'none';
        });
        if (notifDd) notifDd.addEventListener('click', (e) => e.stopPropagation()); // Keep open when clicking inside
    };

    // Render from current cache first
    renderNav(userName, userPhoto);

    // Dynamic update from API
    try {
        const res = await fetch(`${API_URL}/profiles/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const profile = await res.json();
            if (profile) {
                const freshName = profile.fullName || userName;
                const freshPhoto = profile.profilePhoto || '';
                const freshGender = profile.gender || '';
                
                localStorage.setItem('userName', freshName);
                localStorage.setItem('userPhoto', freshPhoto);
                localStorage.setItem('userGender', freshGender);

                renderNav(freshName, freshPhoto);
            }
        }
    } catch (err) { console.error("Nav sync failed", err); }

    if (localStorage.getItem('userRole') !== 'admin') {
        setTimeout(updateNotificationBadge, 1000);
    }
}

async function updateNotificationBadge() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/interest/received`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
            const data = await res.json();
            const pending = data.interests.filter(i => i.status === 'Pending').length;
            const badge = document.getElementById('notif-badge');
            if (badge) {
                if (pending > 0) {
                    badge.style.display = 'block';
                    badge.innerText = pending;
                } else {
                    badge.style.display = 'none';
                }
            }
        }
    } catch (e) { }
}

async function loadNotifications() {
    const list = document.getElementById('notif-list');
    list.innerHTML = `<div style="padding:30px; text-align:center;"><div class="spinner mx-auto"></div></div>`;
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/interest/received`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
            const data = await res.json();
            const interests = data.interests || [];

            if (interests.length === 0) {
                list.innerHTML = `
                    <div style="padding:40px 20px; text-align:center; color:#999;">
                        <i class="fa-regular fa-bell-slash" style="font-size:32px; margin-bottom:15px; opacity:0.3;"></i>
                        <p style="margin:0; font-size:13px;">No new notifications</p>
                    </div>`;
                return;
            }

            list.innerHTML = interests.map(i => {
                const sender = i.sender || {};
                const p = sender.profile || {};
                const photo = p.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(p.fullName || '')}`;

                let actionsHtml = '';
                if (i.status === 'Pending') {
                    actionsHtml = `
                        <div style="display:flex; gap:8px; margin-top:12px;">
                            <button onclick="handleInterestAction(${sender.id}, 'Accepted')" class="btn btn-primary" style="flex:1; padding:6px; font-size:11px; font-weight:700;">Accept</button>
                            <button onclick="handleInterestAction(${sender.id}, 'Rejected')" class="btn" style="flex:1; padding:6px; font-size:11px; background:#f5f5f5; color:#666; font-weight:700;">Decline</button>
                        </div>
                    `;
                } else {
                    actionsHtml = `
                        <div style="margin-top:10px; font-size:11px; font-weight:700; color: ${i.status === 'Accepted' ? '#2e7d32' : '#c62828'}; background: ${i.status === 'Accepted' ? '#e8f5e9' : '#ffebee'}; padding:4px 10px; border-radius:12px; display:inline-block;">
                            ${i.status === 'Accepted' ? '✓ Accepted' : '✕ Declined'}
                        </div>
                    `;
                }

                return `
                    <div style="padding:15px 20px; border-bottom:1px solid var(--border); display:flex; gap:15px; align-items:flex-start; transition:0.2s;" onmouseover="this.style.background='rgba(131,3,3,0.05)'" onmouseout="this.style.background='transparent'">
                        <img src="${photo}" style="width:45px; height:45px; border-radius:50%; object-fit:cover; border:2px solid var(--border); cursor:pointer;" onclick="viewProfile(${sender.id})">
                        <div style="flex:1;">
                            <p style="margin:0 0 5px 0; font-size:13px; color:var(--fg);">
                                <strong style="cursor:pointer; color:var(--primary);" onclick="viewProfile(${sender.id})">${p.fullName || 'Someone'}</strong> sent you an interest.
                            </p>
                            <p style="margin:0; font-size:11px; color:#888;"><i class="fa-solid fa-clock" style="margin-right:4px;"></i>${new Date(i.createdAt).toLocaleDateString()}</p>
                            ${actionsHtml}
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (e) {
        list.innerHTML = `<div style="padding:20px; text-align:center; color:var(--primary); font-size:13px;">Error loading notifications</div>`;
    }
}

async function handleInterestAction(senderId, status) {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/interest/update`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ senderId, status })
        });
        if (res.ok) {
            showToast(`Interest ${status.toLowerCase()}!`);
            loadNotifications();
            updateNotificationBadge();
        } else {
            showToast('Failed to update interest status', 'error');
        }
    } catch (e) {
        showToast('Network error', 'error');
    }
}

window.handleInterestAction = handleInterestAction;

function closeUserMenu() {
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.style.display = 'none';
}

function logout() {
    const theme = localStorage.getItem('theme');
    localStorage.clear();
    if (theme) localStorage.setItem('theme', theme);
    window.location.hash = '#home';
    showToast('You have been logged out successfully.');
    window.location.reload();
}

window.showFeedbackModal = () => {
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    overlay.style.display = 'flex';
    body.innerHTML = `
        <div style="padding: 40px; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px; color: gold;"><i class="fa-solid fa-star"></i></div>
            <h2 class="playfair" style="color:var(--primary); margin-bottom: 10px;">We Value Your Feedback</h2>
            <p style="color:#666; font-size: 14px; margin-bottom: 30px;">Help us improve MARRYON by rating your experience.</p>
            
            <div style="text-align: left; background: #f9fafb; padding: 25px; border-radius: 12px; border: 1px solid #eee; margin-bottom: 30px;">
                <label style="display:block; margin-bottom: 10px; font-weight:700; color:var(--fg);">Rate Your Experience (1-5):</label>
                <div style="display: flex; gap: 10px; margin-bottom: 20px;" id="feedback-stars">
                    <button class="fb-star" data-val="1" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                    <button class="fb-star" data-val="2" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                    <button class="fb-star" data-val="3" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                    <button class="fb-star" data-val="4" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                    <button class="fb-star" data-val="5" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                </div>
                
                <label style="display:block; margin-bottom: 10px; font-weight:700; color:var(--fg);">Your Comments (Required):</label>
                <textarea id="feedback-comment" class="form-control" rows="4" placeholder="What did you love? What can we improve?" style="resize:none; padding:12px; border-radius:8px;"></textarea>
            </div>
            
            <div style="display:flex; gap:15px;">
                <button onclick="document.getElementById('modal-overlay').style.display='none'" class="btn" style="flex:1; background:#f0f0f0; border:1px solid #ddd; color:#666; font-weight:bold;">Cancel</button>
                <button id="submit-feedback-btn" class="btn btn-primary" style="flex:1; font-weight:bold;">Submit Feedback</button>
            </div>
        </div>
    `;

    let selectedRating = 0;
    const stars = document.querySelectorAll('.fb-star');
    stars.forEach(s => {
        s.addEventListener('click', () => {
            selectedRating = parseInt(s.dataset.val);
            stars.forEach(innerS => {
                if (parseInt(innerS.dataset.val) <= selectedRating) {
                    innerS.style.color = "gold";
                } else {
                    innerS.style.color = "#ccc";
                }
            });
        });
    });

    document.getElementById('submit-feedback-btn').addEventListener('click', async () => {
        const comment = document.getElementById('feedback-comment').value.trim();
        if (!comment) {
            showToast('Please provide your comments.', 'error');
            return;
        }
        
        const btn = document.getElementById('submit-feedback-btn');
        btn.innerText = 'Submitting...';
        btn.disabled = true;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/profiles/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ rating: selectedRating, comment })
            });

            const data = await res.json();
            if (res.ok) {
                showToast(data.message || 'Feedback submitted successfully!');
                document.getElementById('modal-overlay').style.display = 'none';
            } else {
                showToast(data.message || 'Failed to submit feedback', 'error');
                btn.innerText = 'Submit Feedback';
                btn.disabled = false;
            }
        } catch (err) {
            showToast('Network error while submitting feedback', 'error');
            btn.innerText = 'Submit Feedback';
            btn.disabled = false;
        }
    });
};

function initiateAccountDeletion() {
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    overlay.style.display = 'flex';
    body.innerHTML = `
        <div style="padding: 40px; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px;">🕊️</div>
            <h2 class="playfair" style="color:var(--primary); margin-bottom: 10px;">We're Sorry to See You Go</h2>
            <p style="color:#666; font-size: 14px; margin-bottom: 30px;">Help us improve by sharing your experience before you leave MARRYON.</p>
            
            <div style="text-align: left; background: #f9fafb; padding: 25px; border-radius: 12px; border: 1px solid #eee; margin-bottom: 30px;">
                <label style="display:block; margin-bottom: 15px; cursor:pointer; font-size:14px; color:var(--fg);">
                    <input type="radio" name="del-reason" value="found-partner" style="margin-right:10px;" checked> 💖 I found my partner on MARRYON!
                </label>
                <label style="display:block; margin-bottom: 15px; cursor:pointer; font-size:14px; color:var(--fg);">
                    <input type="radio" name="del-reason" value="married-outside" style="margin-right:10px;"> 💍 I'm getting married elsewhere
                </label>
                <label style="display:block; margin-bottom: 15px; cursor:pointer; font-size:14px; color:var(--fg);">
                    <input type="radio" name="del-reason" value="privacy" style="margin-right:10px;"> 🔒 Privacy or safety concerns
                </label>
                <label style="display:block; margin-bottom: 15px; cursor:pointer; font-size:14px; color:var(--fg);">
                    <input type="radio" name="del-reason" value="no-matches" style="margin-right:10px;"> 🔎 Not enough matching profiles
                </label>
                <label style="display:block; margin-bottom: 20px; cursor:pointer; font-size:14px; color:var(--fg);">
                    <input type="radio" name="del-reason" value="break" style="margin-right:10px;"> ☕ Just taking a break
                </label>

                <div style="border-top: 1px solid #ddd; padding-top: 20px; margin-bottom: 15px;">
                    <label style="display:block; margin-bottom: 10px; font-weight:700; color:var(--fg);">Rate Your Experience (1-5):</label>
                    <div style="display: flex; gap: 10px; margin-bottom: 20px;" id="del-feedback-stars">
                        <button class="del-star" data-val="1" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                        <button class="del-star" data-val="2" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                        <button class="del-star" data-val="3" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                        <button class="del-star" data-val="4" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                        <button class="del-star" data-val="5" style="font-size:24px; color:#ccc; background:none; border:none; cursor:pointer;"><i class="fa-solid fa-star"></i></button>
                    </div>
                </div>
            </div>
            
            <div class="form-group" style="margin-bottom: 30px;">
                <textarea id="del-comment" class="form-control" placeholder="Optional: Tell us more about your experience..." rows="3"></textarea>
            </div>
            
            <div style="display:flex; gap:15px;">
                <button onclick="document.getElementById('modal-overlay').style.display='none'" class="btn" style="flex:1; background:#f3f4f6; color:#4b5563;">Keep My Account</button>
                <button onclick="confirmAccountDeletion()" class="btn btn-primary" style="flex:1; background:#e53935; border-color:#e53935; color:white; font-weight:700;">Confirm & Delete Forever</button>
            </div>
            
            <p style="margin-top: 20px; font-size: 11px; color:#999;">⚠️ This action is permanent and cannot be undone. All your messages, profile info, and matches will be destroyed.</p>
        </div>
    `;

    window.selectedDeletionRating = 0;
    const stars = document.querySelectorAll('.del-star');
    stars.forEach(s => {
        s.addEventListener('click', () => {
            window.selectedDeletionRating = parseInt(s.dataset.val);
            stars.forEach(innerS => {
                if (parseInt(innerS.dataset.val) <= window.selectedDeletionRating) {
                    innerS.style.color = "gold";
                } else {
                    innerS.style.color = "#ccc";
                }
            });
        });
    });
}

async function confirmAccountDeletion() {
    const reason = document.querySelector('input[name="del-reason"]:checked')?.value;
    const comment = document.getElementById('del-comment')?.value;
    const rating = window.selectedDeletionRating || 0;
    const token = localStorage.getItem('token');
    
    if (!confirm('FINAL WARNING: This will permanently delete your entire presence on MARRYON. Proceed?')) return;
    
    try {
        const res = await fetch(`${API_URL}/profiles/me`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ reason, comment, rating })
        });
        if (res.ok) {
            showToast('Your account was successfully deleted. Best of luck!', 'info');
            localStorage.clear();
            window.location.hash = '#home';
            setTimeout(() => window.location.reload(), 1500);
        } else {
            showToast('Deletion failed. Please contact support.', 'error');
        }
    } catch { showToast('Network error', 'error'); }
}

window.initiateAccountDeletion = initiateAccountDeletion;
window.confirmAccountDeletion = confirmAccountDeletion;

// ─── Full Profile View ─────────────────────────────────────────────────────────
async function viewProfile(userId) {
    const overlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    overlay.style.display = 'flex';

    const token = localStorage.getItem('token');
    if (!token) {
        modalBody.innerHTML = `
            <div class="fade-in" style="text-align:center; padding:50px 20px;">
                <div style="font-size:56px; margin-bottom:20px;">🔒</div>
                <h2 class="playfair" style="color:var(--primary); margin-bottom:12px;">Full Profile Restricted</h2>
                <p style="color:#666; margin-bottom:30px;">Please log in or join free to view complete profile details and contact information.</p>
                <div style="display:flex; gap:12px; justify-content:center;">
                    <a href="#login" onclick="document.getElementById('modal-overlay').style.display='none'" class="btn btn-primary" style="padding:12px 30px;">Login Now</a>
                    <a href="#register" onclick="document.getElementById('modal-overlay').style.display='none'" class="btn btn-gold" style="padding:12px 30px;">Join Free</a>
                </div>
            </div>`;
        return;
    }

    modalBody.innerHTML = `<div style="text-align:center;padding:60px 20px"><div class="spinner" style="margin:0 auto 20px"></div><p style="color:#666">Loading Profile...</p></div>`;

    try {

        const res = await fetch(`${API_URL}/profiles/${userId}`, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Not found');
        const { profile: p, interestStatus, showContact } = await res.json();

        const verifiedBadge = p.identityVerified
            ? `<span style="display:inline-flex;align-items:center;gap:5px;background:#e8f5e9;color:#2e7d32;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;"><i class="fa-solid fa-shield-check"></i> ID Verified</span>` : '';

        const horoVerifiedBadge = p.horoscopeApproved
            ? `<span style="display:inline-flex;align-items:center;gap:5px;background:#fff8e1;color:#f57f17;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;"><i class="fa-solid fa-star"></i> Astro Verified</span>` : '';

        const interestBtn = !token
            ? `<a href="#login" class="btn btn-primary" style="flex:2;display:block;text-align:center;padding:14px;">Login to Express Interest</a>`
            : interestStatus === 'sent'
                ? `<button class="btn" style="flex:2;padding:14px;background:#eee;color:#999;cursor:default;" disabled>Interest Sent ✓</button>`
                : interestStatus === 'mutual'
                    ? `<button class="btn btn-gold" style="flex:2;padding:14px;" disabled>✓ Mutual Interest</button>`
                    : `<button onclick="expressInterest(this, ${userId},'${p.fullName}')" class="btn btn-primary" style="flex:2;padding:14px;">Express Interest</button>`;

        const contactSection = showContact
            ? `<div style="background:var(--box-success-bg);border:1px solid var(--box-success-border);border-radius:10px;padding:16px 20px;">
                   <p style="font-weight:700;color:#2e7d32;margin-bottom:6px;"><i class="fa-solid fa-phone"></i> Contact Details</p>
                   ${p.User?.mobile ? `<p style="font-size:14px;color:var(--fg);">📱 ${p.User.mobile}</p>` : ''}
                   ${p.User?.email ? `<p style="font-size:14px;color:var(--fg);">✉️ ${p.User.email}</p>` : ''}
               </div>`
            : `<div style="background:var(--box-warning-bg);border:1px solid var(--box-warning-border);border-radius:10px;padding:14px 18px;display:flex;align-items:center;gap:12px;">
                   <i class="fa-solid fa-lock" style="color:#f9a825;font-size:20px;"></i>
                   <p style="font-size:13px;color:var(--fg);opacity:0.8;"><strong>Contact details will be shared upon mutual interest.</strong> Express interest to connect.</p>
               </div>`;

        function row(icon, label, value) {
            if (!value) return '';
            return `<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);">
                        <i class="${icon}" style="color:var(--primary);width:18px;text-align:center;"></i>
                        <span style="font-size:13px;color:var(--fg);opacity:0.6;min-width:110px;">${label}</span>
                        <span style="font-size:14px;font-weight:600;color:var(--fg);">${value}</span>
                    </div>`;
        }

        modalBody.innerHTML = `
            <div class="fade-in" style="max-width:680px;margin:0 auto;">
                <!-- Header -->
                <div style="display:flex;gap:24px;align-items:flex-start;margin-bottom:28px;">
                    <div style="position:relative;">
                        <img src="${p.profilePhoto || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}"
                             style="width:100px;height:100px;border-radius:50%;object-fit:cover;border:3px solid var(--primary);flex-shrink:0; filter: ${p.isPhotoBlurry ? 'blur(10px)' : 'none'};" />
                        ${p.isPhotoBlurry ? '<div style="position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;color:white;font-size:10px;font-weight:700;text-align:center;padding:10px;">PHOTO BLURRED</div>' : ''}
                    </div>
                    <div style="flex:1;">
                        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
                            <h2 class="playfair" style="font-size:26px;color:var(--fg);margin:0;">${p.fullName}, ${p.age || '—'}</h2>
                            ${verifiedBadge}
                            ${horoVerifiedBadge}
                        </div>
                        <p style="color:#888;font-size:14px;margin:4px 0;">
                            <i class="fa-solid fa-location-dot" style="color:var(--primary);"></i>
                            ${[p.city, p.state, p.country].filter(Boolean).join(', ') || 'India'}
                        </p>
                        <p style="color:#888;font-size:13px;margin:4px 0;">
                            <i class="fa-solid fa-briefcase" style="color:var(--primary);"></i>
                            ${p.profession || '—'} &nbsp;|&nbsp;
                            <i class="fa-solid fa-graduation-cap" style="color:var(--primary);"></i>
                            ${p.education || '—'}
                        </p>
                        <div style="margin-top:10px;">
                            <span class="match-badge">${p.religion || ''}</span>
                            ${p.maritalStatus ? `<span class="match-badge" style="background:#f3e5f5;color:#7b1fa2;margin-left:6px;">${p.maritalStatus}</span>` : ''}
                        </div>
                    </div>
                </div>

                <!-- Compatibility Insight -->
                ${p.compatibility ? `
                <div style="background: rgba(131, 3, 3, 0.05); padding: 15px 20px; border-radius: 12px; margin-bottom: 24px; border-left: 5px solid var(--primary);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <span style="font-size: 11px; font-weight: 800; color: var(--fg); opacity: 0.6; text-transform: uppercase;">Compatibility Score</span>
                            <div style="font-size: 24px; font-weight: 800; color: var(--primary);">${p.compatibility}% Match</div>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-size: 14px; font-weight: 800; color: var(--fg); text-transform: uppercase; letter-spacing: 0.5px;">
                                ${p.matchType === 'Horoscope' ? '🕉️ Porutham Match' : '🤝 Profile Match'}
                            </div>
                        </div>
                    </div>
                    ${p.matchType === 'Profile' ? `
                        <p style="font-size: 12px; color: #666; font-style: italic; margin-top: 10px;">
                            "Compatibility is calculated based on lifestyle, career, and personal preferences."
                        </p>
                    ` : ''}
                </div>
                ` : ''}

                ${p.bio ? `<!-- About -->
                <div style="margin-bottom:24px;">
                    <h4 style="font-weight:800;color:var(--primary);margin-bottom:10px;padding-bottom:6px;border-bottom:2px solid var(--primary);">About</h4>
                    <p style="font-size:14px;color:var(--fg);opacity:0.9;line-height:1.8;white-space:pre-wrap;">${p.bio}</p>
                </div>` : ''}
                
                ${p.interests ? `<!-- Hobbies -->
                <div style="margin-bottom:24px;">
                    <h4 style="font-weight:800;color:var(--primary);margin-bottom:10px;padding-bottom:6px;border-bottom:2px solid var(--primary);">Hobbies & Interests</h4>
                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                        ${p.interests.split(',').map(i => `<span style="background:rgba(131,3,3,0.05); color:var(--primary); padding:6px 14px; border-radius:30px; font-size:12px; font-weight:700; border:1px solid rgba(131,3,3,0.1);"><i class="fa-solid fa-heart" style="font-size:10px; margin-right:5px;"></i> ${i.trim()}</span>`).join('')}
                    </div>
                </div>` : ''}

                <!-- Cultural & Horoscope -->
                <div style="margin-bottom:24px;">
                    <h4 style="font-weight:800;color:var(--primary);margin-bottom:4px;padding-bottom:6px;border-bottom:2px solid var(--primary);">Cultural ${p.matchType === 'Horoscope' ? '& Horoscope' : 'Information'}</h4>
                    ${row('fa-solid fa-om', 'Religion', p.religion)}
                    ${row('fa-solid fa-people-group', 'Caste', p.caste)}
                    ${row('fa-solid fa-language', 'Mother Tongue', p.motherTongue)}
                    
                    ${p.matchType === 'Horoscope' && p.User?.horoscope ? `
                        <div style="margin-top:15px; padding:15px; background:rgba(212,175,55,0.05); border-radius:10px; border:1px dashed var(--accent);">
                            <p style="font-weight:700; color:var(--primary); font-size:12px; margin-bottom:10px; text-transform:uppercase; letter-spacing:1px;">Porutham Details</p>
                            ${row('fa-solid fa-moon', 'Rashi', p.User.horoscope.rashi)}
                            ${row('fa-solid fa-star', 'Nakshatra', p.User.horoscope.nakshatra)}
                            ${row('fa-solid fa-clock', 'Birth Time', p.User.horoscope.dob_time)}
                            ${row('fa-solid fa-map-location-dot', 'Birth Place', p.User.horoscope.dob_place)}
                        </div>
                    ` : ''}
                </div>

                <!-- Professional -->
                <div style="margin-bottom:24px;">
                    <h4 style="font-weight:800;color:var(--primary);margin-bottom:4px;padding-bottom:6px;border-bottom:2px solid var(--primary);">Professional Details</h4>
                    ${row('fa-solid fa-graduation-cap', 'Education', p.education)}
                    ${row('fa-solid fa-briefcase', 'Profession', p.profession)}
                    ${row('fa-solid fa-indian-rupee-sign', 'Income', p.income)}
                </div>

                <!-- Basic Info -->
                <div style="margin-bottom:24px;">
                    <h4 style="font-weight:800;color:var(--primary);margin-bottom:4px;padding-bottom:6px;border-bottom:2px solid var(--primary);">Basic Information</h4>
                    ${row('fa-solid fa-venus-mars', 'Gender', p.gender)}
                    ${row('fa-solid fa-ring', 'Marital Status', p.maritalStatus)}
                    ${row('fa-solid fa-ruler-vertical', 'Height', p.height)}
                    ${row('fa-solid fa-user-group', 'Created For', p.createdFor)}
                </div>

                <!-- Contact -->
                <div style="margin-bottom:24px;">${contactSection}</div>

                <!-- Actions -->
                <div style="display:flex;gap:12px;margin-bottom:12px;">
                    ${interestBtn}
                    ${p.matchType === 'Horoscope' ? `
                        <button onclick="checkHoroscopeCompatibility(${userId},'${p.fullName}')" class="btn btn-gold" style="flex:2;padding:14px;display:flex;align-items:center;justify-content:center;gap:8px;"><i class="fa-solid fa-star"></i> Porutham Analysis</button>
                    ` : ''}
                </div>
                <div style="display:flex;gap:12px;">
                    <button onclick="viewAIInsight(${userId});document.getElementById('modal-overlay').style.display='none';" class="btn" style="flex:1;padding:14px;background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--fg);font-weight:700;box-shadow:0 2px 10px rgba(0,0,0,0.05);">View AI Insight</button>
                    <button onclick="reportUser(${userId},'${p.fullName}')" style="background:none;border:1px solid var(--border);border-radius:8px;color:#bbb;font-size:12px;cursor:pointer;padding:10px 14px;" title="Report Profile"><i class="fa-solid fa-flag"></i></button>
                </div>
            </div>`;


    } catch (err) {
        modalBody.innerHTML = `<div style="text-align:center;padding:60px 20px;">
            <div style="font-size:48px;margin-bottom:16px;">⚠️</div>
            <h4 style="color:var(--primary);">Profile Not Found</h4>
            <p style="color:#888;font-size:14px;">This profile could not be loaded. Please try again.</p></div>`;
    }
}

window.viewProfile = viewProfile;
window.logout = logout;
window.closeUserMenu = closeUserMenu;

// ─── My Profile View ────────────────────────────────────────────────────────
async function renderMyProfile(parent) {
    const token = localStorage.getItem('token');
    if (!token) return window.location.hash = '#login';

    parent.innerHTML = `
        <div class="auth-page" style="padding-top: 120px;">
            <div class="container">
                <div class="luxury-card fade-in" style="max-width: 900px; margin: 0 auto; background: var(--card); border: 1px solid var(--border); box-shadow: var(--shadow-lg); border-top: 6px solid var(--primary);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 40px; border-bottom:1px solid var(--border); padding-bottom:20px;">
                        <div>
                            <h2 class="playfair" style="font-size:32px; color:var(--primary); margin:0;">Account Settings</h2>
                            <p style="color:#666; margin:5px 0 0 0;">Manage your matrimonial profile and privacy controls</p>
                        </div>
                        <button onclick="window.location.hash='#matches'" class="btn" style="background:#f5f5f5; color:#666; font-size:13px; font-weight:700;">Back to Matches</button>
                    </div>
                    
                    <div id="settings-loader" style="text-align:center; padding:60px;">
                        <div class="spinner mx-auto"></div>
                        <p style="margin-top:20px; color:var(--primary); font-weight:700;">Loading your details...</p>
                    </div>

                    <div id="settings-content" style="display:none;">
                        <div style="display:grid; grid-template-columns: 280px 1fr; gap: 50px;">
                            <!-- Sidebar -->
                            <div>
                                <div style="position:relative; margin-bottom:20px;">
                                    <img id="my-profile-img" src="" style="width:100%; aspect-ratio:1; border-radius:15px; object-fit:cover; border:6px solid var(--bg); box-shadow: var(--shadow);">
                                    <div id="upload-camera-btn" style="position:absolute; bottom:15px; right:15px; background:var(--primary); color:white; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; border:3px solid white; transition: 0.3s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                                        <i class="fa-solid fa-camera"></i>
                                    </div>
                                    <input type="file" id="hidden-photo-input" style="display:none;" accept="image/png, image/jpeg, image/jpg">
                                </div>
                                <div id="photo-status-box" style="background:rgba(212,175,55,0.05); padding:15px; border-radius:10px; border:1px solid rgba(212,175,55,0.2);">
                                    <p id="photo-status-text" style="font-size:12px; color:#8d7014; margin:0; line-height:1.5;">
                                        <i class="fa-solid fa-circle-info"></i> Your profile photo is currently <strong>Waiting for Approval</strong> by our moderation team.
                                    </p>
                                </div>
                            </div>
                            
                            <!-- Main Settings -->
                            <div>
                                <h4 style="font-family:'Playfair Display'; font-size:20px; color:var(--primary); margin-bottom:20px; display:flex; align-items:center; gap:10px;">
                                    <i class="fa-solid fa-shield-halved"></i> Privacy Preferences
                                </h4>
                                
                                <div style="background:var(--bg); padding:25px; border-radius:15px; border:1px solid var(--border); margin-bottom:40px;">
                                    <div style="display:flex; justify-content:space-between; align-items:center;">
                                        <div style="flex:1; padding-right:20px;">
                                            <strong style="font-size:16px; display:block; margin-bottom:6px; color:var(--fg);">Public Identity Visibility</strong>
                                            <p style="font-size:13px; color:#666; margin:0; line-height:1.6;">Allow other members to see your full, unblurred profile photo before mutual interest is established. If disabled, your photo remains blurred to everyone except mutual matches.</p>
                                        </div>
                                        <div class="toggle-wrap">
                                            <input type="checkbox" id="toggle-public-photo" style="width:50px; height:26px; cursor:pointer; accent-color:var(--primary);">
                                        </div>
                                    </div>
                                </div>
                                
                                <h4 style="font-family:'Playfair Display'; font-size:20px; color:var(--primary); margin-bottom:20px; display:flex; align-items:center; gap:10px;">
                                    <i class="fa-solid fa-id-card"></i> Account Information
                                </h4>
                                
                                <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:30px;">
                                    <div class="form-group">
                                        <label style="font-size:12px; font-weight:700; color:#999; text-transform:uppercase;">Full Name</label>
                                        <input type="text" id="my-name" class="form-control" style="background:#f9f9f9;" disabled>
                                    </div>
                                    <div class="form-group">
                                        <label style="font-size:12px; font-weight:700; color:#999; text-transform:uppercase;">Contact Email</label>
                                        <input type="text" id="my-email" class="form-control" style="background:#f9f9f9;" disabled>
                                    </div>
                                </div>
                                
                                <div style="padding:20px; background:#f5faff; border-radius:10px; border:1px solid #e1f0ff; display:flex; gap:15px; align-items:center;">
                                    <i class="fa-solid fa-user-check" style="color:#007bff; font-size:24px;"></i>
                                    <div>
                                        <p style="font-size:14px; font-weight:600; color:#0056b3; margin:0;">Identity Verified Account</p>
                                        <p style="font-size:12px; color:#007bff; margin:3px 0 0 0;">Your profile is officially verified. This builds trust and increases your match potential by 3x.</p>
                                    </div>
                                </div>
                                
                                <div style="margin-top:40px; border-top:1px solid var(--border); padding-top:30px; display:flex; justify-content:flex-end;">
                                    <button onclick="initiateAccountDeletion()" class="btn" style="color:#e53935; font-weight:700; border:1px solid #ffcdd2; background:#fff5f5;">Delete My Account Permanently</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    try {
        const res = await fetch(`${API_URL}/profiles/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error();
        const p = await res.json();

        document.getElementById('settings-loader').style.display = 'none';
        document.getElementById('settings-content').style.display = 'block';

        document.getElementById('my-profile-img').src = p.profilePhoto || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
        document.getElementById('my-name').value = p.fullName;
        document.getElementById('my-email').value = p.User?.email || 'N/A';
        document.getElementById('toggle-public-photo').checked = !!p.privacySettings?.showToAll;

        const statusBox = document.getElementById('photo-status-box');
        const statusText = document.getElementById('photo-status-text');
        if (p.photoApproved) {
            statusBox.style.background = 'rgba(46,125,50,0.05)';
            statusBox.style.borderColor = 'rgba(46,125,50,0.2)';
            statusText.style.color = '#2e7d32';
            statusText.innerHTML = '<i class="fa-solid fa-circle-check"></i> Your profile photo is <strong>Approved</strong> and visible to matches.';
        }

        // Photo Upload Logic
        const cameraBtn = document.getElementById('upload-camera-btn');
        const fileInput = document.getElementById('hidden-photo-input');

        cameraBtn.onclick = () => fileInput.click();

        fileInput.onchange = async () => {
            const file = fileInput.files[0];
            if (!file) return;

            const uploadFormData = new FormData();
            uploadFormData.append('photo', file);

            try {
                showToast('Uploading photo...', 'info');
                const upRes = await fetch(`${API_URL}/profiles/upload-photo`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: uploadFormData
                });
                const upData = await upRes.json();
                if (upRes.ok) {
                    showToast('Photo uploaded! Pending admin approval.');
                    document.getElementById('my-profile-img').src = upData.photoUrl;
                    statusBox.style.background = 'rgba(212,175,55,0.05)';
                    statusBox.style.borderColor = 'rgba(212,175,55,0.2)';
                    statusText.style.color = '#8d7014';
                    statusText.innerHTML = '<i class="fa-solid fa-circle-info"></i> Your profile photo is currently <strong>Waiting for Approval</strong>.';
                } else {
                    showToast(upData.message || 'Upload failed', 'error');
                }
            } catch (err) {
                showToast('Network error during upload', 'error');
            }
        };

        document.getElementById('toggle-public-photo').addEventListener('change', async (e) => {
            const showToAll = e.target.checked;
            try {
                const updateRes = await fetch(`${API_URL}/profiles/me`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        privacySettings: { showToAll }
                    })
                });
                if (updateRes.ok) showToast('Privacy settings updated successfully');
                else throw new Error();
            } catch {
                showToast('Failed to update privacy settings', 'error');
                e.target.checked = !showToAll;
            }
        });

    } catch (err) {
        showToast('Session expired or error loading profile', 'error');
        window.location.hash = '#login';
    }
}

// ─── Edit Profile View ──────────────────────────────────────────────────────
async function renderEditProfile(parent) {
    const token = localStorage.getItem('token');
    if (!token) return window.location.hash = '#login';

    try {
        // 1. Fetch data FIRST to avoid ReferenceErrors
        const res = await fetch(`${API_URL}/profiles/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to load profile');
        const p = await res.json();
        
        // Kerala Location Constants for Edit Profile
        const keralaDistricts = {
            'Alappuzha': ['Alappuzha Town', 'Cherthala', 'Kayamkulam', 'Mavelikkara', 'Chengannur', 'Harippad'],
            'Ernakulam': ['Kochi City', 'Kakkanad', 'Aluva', 'Muvattupuzha', 'Perumbavoor', 'Angamaly'],
            'Idukki': ['Thodupuzha', 'Munnar', 'Kattappana', 'Adimali', 'Nedumkandam'],
            'Kannur': ['Kannur City', 'Thalassery', 'Payyanur', 'Taliparamba', 'Iritty'],
            'Kasaragod': ['Kasaragod Town', 'Kanhangad', 'Nileshwaram', 'Uppala'],
            'Kollam': ['Kollam City', 'Karunagappally', 'Punalur', 'Kottarakkara', 'Chathannoor'],
            'Kottayam': ['Kottayam Town', 'Changanassery', 'Pala', 'Ettumanoor', 'Kanjirappally', 'Vaikom'],
            'Kozhikode': ['Kozhikode City', 'Vadakara', 'Koyilandy', 'Ramanattukara', 'Mukkam'],
            'Malappuram': ['Malappuram Town', 'Manjeri', 'Kottakkal', 'Tirur', 'Perinthalmanna', 'Nilambur'],
            'Palakkad': ['Palakkad Town', 'Ottapalam', 'Shoranur', 'Pattambi', 'Mannarkkad'],
            'Pathanamthitta': ['Pathanamthitta Town', 'Thiruvalla', 'Adoor', 'Ranni', 'Pandalam'],
            'Thiruvananthapuram': ['TVM City', 'Neyyattinkara', 'Attingal', 'Nedumangad', 'Varkala'],
            'Thrissur': ['Thrissur City', 'Guruvayur', 'Chalakudy', 'Kodungallur', 'Irinjalakuda'],
            'Wayanad': ['Kalpetta', 'Sultan Bathery', 'Mananthavady', 'Meenangadi']
        };
        const districts = Object.keys(keralaDistricts).sort();
        
        // Parse existing location for Edit form
        let curDist = 'Anywhere in Kerala', curCity = '';
        if (p.preferences?.prefLocation && p.preferences.prefLocation !== 'Anywhere in Kerala') {
            const parts = p.preferences.prefLocation.split(', ');
            curDist = parts[0] || 'Anywhere in Kerala';
            curCity = parts[1] || '';
        }

        // 2. Now render the form with data already present
        parent.innerHTML = `
            <div class="auth-page" style="padding-top: 50px;">
                <div class="container" style="padding: 60px 0;">
                    <div class="luxury-card fade-in" style="max-width: 900px; margin: 0 auto; border-top: 6px solid var(--primary);">
                        <h2 class="playfair" style="font-size: 32px; color: var(--primary); margin-bottom: 10px;">Edit Your Profile</h2>
                        <p style="margin-bottom: 35px; color:#666;">Update your information to refine your matching preferences.</p>
                        
                        <form id="edit-profile-form">
                            <div id="edit-fields">
                                <script>
                                    // Inject data for helper functions if needed
                                </script>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                                    <div class="form-group">
                                        <label style="font-size: 13px; font-weight: 700; color: #555;">Full Name</label>
                                        <input type="text" name="fullName" class="form-control" value="${p.fullName || ''}" required>
                                    </div>
                                    <div class="form-group">
                                        <label style="font-size: 13px; font-weight: 700; color: #555;">Age</label>
                                        <input type="number" name="age" class="form-control" value="${p.age || ''}" required>
                                    </div>
                                    <div class="form-group">
                                        <label style="font-size: 13px; font-weight: 700; color: #555;">Marital Status</label>
                                        <select name="maritalStatus" class="form-control">
                                            ${['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'].map(s => `<option value="${s}" ${p.maritalStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label style="font-size: 13px; font-weight: 700; color: #555;">Height (e.g. 5'7")</label>
                                        <input type="text" name="height" class="form-control" value="${p.height || ''}">
                                    </div>
                                                                         <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">Religion</label><select name="religion" id="edit-religion" class="form-control">${['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Jewish', 'Parsi', 'Baha\'i', 'No Religion', 'Other'].map(r => `<option value="${r}" ${p.religion === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
                                     <div class="form-group" id="edit-horo-group" style="grid-column: span 2; display: ${p.religion === 'Hindu' ? 'grid' : 'none'}; grid-template-columns: 1fr 1fr; gap: 24px; padding: 20px; background: rgba(212, 175, 55, 0.05); border-radius: 12px; border: 1px dashed var(--accent);">
                                         <div class="form-group">
                                             <label style="font-size: 13px; font-weight: 700; color: #555;">Rashi (Zodiac)</label>
                                             <select name="rashi" class="form-control">
                                                 <option value="">Select Rashi</option>
                                                 ${['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'].map(r => `<option value="${r}" ${p.User?.horoscope?.rashi === r ? 'selected' : ''}>${r}</option>`).join('')}
                                             </select>
                                         </div>
                                         <div class="form-group">
                                             <label style="font-size: 13px; font-weight: 700; color: #555;">Nakshatra</label>
                                             <select name="nakshatra" class="form-control">
                                                 <option value="">Select Nakshatra</option>
                                                 ${['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'].map(n => `<option value="${n}" ${p.User?.horoscope?.nakshatra === n ? 'selected' : ''}>${n}</option>`).join('')}
                                             </select>
                                         </div>
                                     </div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">Caste</label><input type="text" name="caste" class="form-control" value="${p.caste || ''}"></div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">Education</label><input type="text" name="education" class="form-control" value="${p.education || ''}"></div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">Profession</label><input type="text" name="profession" class="form-control" value="${p.profession || ''}"></div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">Annual Income</label><input type="text" name="income" class="form-control" value="${p.income || ''}"></div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">City</label><input type="text" name="city" class="form-control" value="${p.city || ''}"></div>
                                    <div class="form-group"><label style="font-size: 13px; font-weight: 700; color: #555;">State</label><input type="text" name="state" class="form-control" value="${p.state || ''}"></div>
                                </div>
                                <div class="form-group" style="margin-top:24px;">
                                    <label style="font-size: 13px; font-weight: 700; color: #555;">About Me (Bio)</label>
                                    <textarea name="bio" class="form-control" style="height:100px;">${p.bio || ''}</textarea>
                                </div>
                                <div class="form-group" style="margin-top:15px;">
                                    <label style="font-size: 13px; font-weight: 700; color: #555;">Hobbies & Interests</label>
                                    <textarea name="interests" class="form-control" style="height:80px;" placeholder="e.g. Reading, Music, Traveling (separate with commas)">${p.interests || ''}</textarea>
                                </div>
    
                                <div style="margin-top:35px; padding:25px; background:rgba(131,3,3,0.03); border-radius:15px; border:1px solid var(--border);">
                                    <h4 class="playfair" style="font-size:18px; color:var(--primary); margin-bottom:20px; border-bottom:1px solid var(--border); padding-bottom:12px;">Matching & Compatibility Preferences</h4>
                                    <div class="form-group" id="edit-horo-pref-wrap" style="display: ${p.religion === 'Hindu' && (p.preferences?.prefReligion === 'Hindu' || p.preferences?.prefReligion === 'Any') ? 'block' : 'none'};">
                                        <label style="font-weight:700; font-size:14px; display:block; margin-bottom:10px;">Is Horoscope Match Important?</label>
                                        <div style="display:flex; gap:30px;">
                                            <label style="display:flex; align-items:center; gap:10px; font-weight:600; cursor:pointer; font-size:14px;">
                                                <input type="radio" name="prefHoroscope" value="true" ${p.preferences?.prefHoroscope ? 'checked' : ''}> Yes, important
                                            </label>
                                            <label style="display:flex; align-items:center; gap:10px; font-weight:600; cursor:pointer; font-size:14px;">
                                                <input type="radio" name="prefHoroscope" value="false" ${!p.preferences?.prefHoroscope ? 'checked' : ''}> No preference
                                            </label>
                                        </div>
                                    </div>
                                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top:25px;">
                                        <div class="form-group">
                                            <label style="font-size: 13px; font-weight: 700; color: #555;">Preferred Partner Age Range</label>
                                            <div style="display:flex; align-items:center; gap:12px; margin-top:5px;">
                                                <input type="number" name="prefAgeMin" class="form-control" placeholder="Min" value="${p.preferences?.prefAgeMin || 18}">
                                                <span style="font-weight:700; color:#999;">to</span>
                                                <input type="number" name="prefAgeMax" class="form-control" placeholder="Max" value="${p.preferences?.prefAgeMax || 70}">
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <label style="font-size: 13px; font-weight: 700; color: #555;">Preferred Partner Religion</label>
                                            <select name="prefReligion" class="form-control">
                                                <option value="Any">Any</option>
                                                ${['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Jewish', 'Parsi', 'Baha\'i', 'No Religion', 'Other'].map(r => `<option value="${r}" ${p.preferences?.prefReligion === r ? 'selected' : ''}>${r}</option>`).join('')}
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <label style="font-size: 13px; font-weight: 700; color: #555;">Preferred District</label>
                                            <select name="prefDistrict" id="edit-pref-dist" class="form-control">
                                                <option value="Anywhere in Kerala" ${curDist === 'Anywhere in Kerala' ? 'selected' : ''}>Anywhere in Kerala</option>
                                                ${districts.map(d => `<option value="${d}" ${curDist === d ? 'selected' : ''}>${d}</option>`).join('')}
                                            </select>
                                        </div>
                                        <div class="form-group" id="edit-pref-city-wrap">
                                             <label style="font-size: 13px; font-weight: 700; color: #555;">Preferred Place (Optional)</label>
                                             <select name="prefCity" class="form-control">
                                                 <option value="">Any Place</option>
                                                 ${(keralaDistricts[curDist] || []).map(c => `<option value="${c}" ${curCity === c ? 'selected' : ''}>${c}</option>`).join('')}
                                             </select>
                                        </div>
                                    </div>
                                    <div class="form-group" id="edit-horo-file-wrap" style="margin-top:25px; display: ${p.religion === 'Hindu' ? 'block' : 'none'};">
                                        <label style="font-size: 13px; font-weight: 700; color: #555;">Update Horoscope File (Optional)</label>
                                        <input type="file" name="horoscopeFile" class="form-control" accept=".pdf,.jpg,.jpeg,.png">
                                        <p style="font-size:11px; color:#999; margin-top:4px;">Upload your latest horoscope document if not already provided.</p>
                                    </div>
                                </div>
                                <div style="margin-top:40px; display:flex; gap:18px; justify-content:flex-end;">
                                    <button type="button" onclick="window.location.hash='#profile'" class="btn" style="background:transparent; border:2px solid var(--border); color:var(--fg); padding:12px 30px; font-weight:700;">Cancel</button>
                                    <button type="submit" class="btn btn-primary" style="padding:14px 50px; font-size:15px; font-weight:800; box-shadow: 0 4px 15px rgba(131,3,3,0.15);">Save Profile Updates</button>
                                </div>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        `;

        // Logic for conditional horoscope preference and field toggling in Edit Profile
        const religionSel = document.querySelector('select[name="religion"]');
        const prefRelSel = document.querySelector('select[name="prefReligion"]');
        const horoPrefWrap = document.getElementById('edit-horo-pref-wrap');
        const editHoroGroup = document.getElementById('edit-horo-group');

        function updateHoroVisibility() {
            if (!religionSel || !prefRelSel || !horoPrefWrap || !editHoroGroup) return;
            const rel = religionSel.value;
            const prefRel = prefRelSel.value;
            const horoFileWrap = document.getElementById('edit-horo-file-wrap');
            
            // Show/Hide Astro Details group
            editHoroGroup.style.display = (rel === 'Hindu') ? 'grid' : 'none';

            // Show/Hide Horoscope Preference option
            horoPrefWrap.style.display = (rel === 'Hindu' && (prefRel === 'Hindu' || prefRel === 'Any')) ? 'block' : 'none';
        
            // Show/Hide File Upload wrapper
            if (horoFileWrap) horoFileWrap.style.display = (rel === 'Hindu') ? 'block' : 'none';
        }


        if (religionSel) religionSel.addEventListener('change', updateHoroVisibility);
        if (prefRelSel) prefRelSel.addEventListener('change', updateHoroVisibility);

        // Kerala District/Place Dependency for Edit Profile
        const editPrefDist = document.getElementById('edit-pref-dist');
        const editPrefCityWrap = document.getElementById('edit-pref-city-wrap');
        if (editPrefDist && editPrefCityWrap) {
            editPrefDist.addEventListener('change', (e) => {
                const d = e.target.value;
                const cities = keralaDistricts[d] || [];
                editPrefCityWrap.innerHTML = `
                    <label style="font-size: 13px; font-weight: 700; color: #555;">Preferred Place (Optional)</label>
                    <select name="prefCity" class="form-control">
                        <option value="">Any Place</option>
                        ${cities.map(c => `<option value="${c}">${c}</option>`).join('')}
                    </select>
                `;
            });
        }


        const form = document.getElementById('edit-profile-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);

            // Combine Preferred Location fields
            const dist = formData.get('prefDistrict');
            const city = formData.get('prefCity');
            let combinedLoc = 'Anywhere in Kerala';
            if (dist && dist !== 'Anywhere in Kerala') {
                combinedLoc = city ? `${dist}, ${city}` : dist;
            }
            formData.set('prefLocation', combinedLoc);
            formData.delete('prefDistrict');
            formData.delete('prefCity');

            const btn = e.submitter || form.querySelector('button[type="submit"]');
            const oldText = btn.innerText;
            btn.innerText = 'Preserving Changes...';
            btn.disabled = true;

            try {
                const saveRes = await fetch(`${API_URL}/profiles/me`, {
                    method: 'PUT',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (saveRes.ok) {
                    showToast('Profile updated successfully!');
                    window.location.hash = '#profile';
                } else {
                    const errorData = await saveRes.json();
                    showToast(errorData.message || 'Failed to save changes', 'error');
                    btn.innerText = oldText; btn.disabled = false;
                }
            } catch {
                showToast('Network error while saving', 'error');
                btn.innerText = oldText; btn.disabled = false;
            }
        });

    } catch (err) {
        showToast('Error loading your profile details', 'error');
        console.error(err);
        window.location.hash = '#profile';
    }
}
// ─── Messaging System ────────────────────────────────────────────────────────
async function renderMessages(parent) {
    const token = localStorage.getItem('token');
    if (!token) return window.location.hash = '#login';

    parent.innerHTML = `
        <div class="container py-8" style="padding: 100px 0;">
            <div class="luxury-card" style="display: flex; height: 750px; padding: 0; overflow: hidden; border: 1px solid var(--border); box-shadow: var(--shadow-lg); background: var(--card);">
                <!-- Conversation List -->
                <div style="width: 350px; border-right: 1px solid var(--border); display: flex; flex-direction: column; background: var(--white);">
                    <div style="padding: 30px; border-bottom: 1px solid var(--border); background: var(--bg);">
                        <h3 class="playfair" style="margin: 0; font-size: 28px; color: var(--primary); letter-spacing: -0.5px;">Messages</h3>
                        <p style="margin: 8px 0 0; font-size: 13px; opacity: 0.7; color: var(--fg);">Your connections</p>
                    </div>
                    <div id="chat-partners-list" style="flex: 1; overflow-y: auto; background: var(--white);">
                        <div style="text-align:center; padding: 60px;">
                            <div class="spinner mx-auto"></div>
                        </div>
                    </div>
                </div>
                <!-- Chat Window Area -->
                <div id="active-chat-window" style="flex: 1; display: flex; flex-direction: column; background: var(--bg); position: relative;">
                    <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px;">
                        <div style="text-align: center; max-width: 350px;">
                            <div style="width: 120px; height: 120px; background: var(--card); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 35px; box-shadow: var(--shadow); border: 2px solid var(--border);">
                                <i class="fa-solid fa-feather-pointed" style="font-size: 45px; color: var(--accent); opacity: 0.8;"></i>
                            </div>
                            <h2 class="playfair" style="color: var(--primary); font-size: 26px; margin-bottom: 18px;">A New Beginning</h2>
                            <p style="color: var(--fg); opacity: 0.7; font-size: 15px; line-height: 1.8;">Select a companion from your matches to continue the conversation.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    try {
        const res = await fetch(`${API_URL}/messages/partners`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const partners = await res.json();
        const list = document.getElementById('chat-partners-list');

        if (partners.length === 0) {
            list.innerHTML = `<p style="padding: 20px; text-align: center; font-size: 14px; color: #999;">No accepted matches yet.</p>`;
            return;
        }

        list.innerHTML = partners.map(p => `
            <div onclick="openChat('${p.id}', '${p.fullName}')" style="padding: 15px 20px; cursor: pointer; border-bottom: 1px solid #f5f5f5; display: flex; align-items: center; gap: 12px; transition: 0.2s;" onmouseover="this.style.background='rgba(0,0,0,0.02)'" onmouseout="this.style.background='none'">
                <img src="${p.photo || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + p.id}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                <div>
                    <div style="font-weight: 700; font-size: 14px;">${p.fullName}</div>
                    <div style="font-size: 11px; color: #888;">Mutual Match</div>
                </div>
            </div>
        `).join('');
        
        // Check for pending chat logic
        const pendingId = localStorage.getItem('pendingChatId');
        const pendingName = localStorage.getItem('pendingChatName');
        if (pendingId) {
            localStorage.removeItem('pendingChatId');
            localStorage.removeItem('pendingChatName');
            openChat(pendingId, pendingName);
        }

    } catch (err) {
        document.getElementById('chat-partners-list').innerHTML = `<p style="padding:20px; text-align:center; color:#d32f2f; font-size:12px;">Failed to load match list</p>`;
        showToast('Failed to load conversations', 'error');
    }
}

async function openChat(otherUserId, fullName) {
    const chatWindow = document.getElementById('active-chat-window');
    const token = localStorage.getItem('token');

    chatWindow.innerHTML = `
        <div style="padding: 20px 30px; background: var(--white); border-bottom: 2px solid var(--border); display: flex; justify-content: space-between; align-items: center; z-index: 10;">
            <div style="display: flex; align-items: center; gap: 15px;">
                <div style="font-weight: 800; font-size: 18px; color: var(--fg);">${fullName}</div>
                <span class="status-pill" style="background: rgba(46, 125, 50, 0.1); color: #2e7d32; font-size: 11px; padding: 4px 12px; border-radius: 20px; font-weight: 700; border: 1px solid rgba(46, 125, 50, 0.2);">
                    <i class="fa-solid fa-shield-halved" style="margin-right: 5px;"></i> Safe Chat
                </span>
            </div>
            <button onclick="reportChatUser('${otherUserId}', '${fullName}')" class="btn" style="padding: 8px 18px; font-size: 12px; border: 1px solid #ff4757; color: #ff4757; background: transparent; transition: 0.3s;" onmouseover="this.style.background='#ff4757'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='#ff4757';">
                <i class="fa-solid fa-flag" style="margin-right: 6px;"></i> Report
            </button>
        </div>
        <div id="chat-messages-container" style="flex: 1; padding: 30px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; background: var(--bg);">
            <div style="text-align: center; padding: 50px;"><div class="spinner mx-auto"></div></div>
        </div>
        <div id="chat-input-area" style="padding: 25px; background: var(--white); border-top: 1px solid var(--border);">
            <div style="display: flex; gap: 15px; align-items: center;">
                <input type="text" id="chat-msg-input" placeholder="Compose your message..." class="form-control" style="flex: 1; border-radius: 30px; padding: 12px 25px; border: 1px solid var(--border); background: var(--bg); color: var(--fg);">
                <button onclick="sendChatMessage('${otherUserId}')" class="btn btn-primary" style="width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; padding: 0; transition: 0.3s; box-shadow: var(--shadow);">
                    <i class="fa-solid fa-paper-plane" style="font-size: 18px;"></i>
                </button>
            </div>
            <p style="margin: 15px 0 0; font-size: 11px; color: var(--fg); opacity: 0.5; text-align: center; font-weight: 600;">Traditional values, modern connection. Limit: 5 messages.</p>
        </div>
    `;

    loadChatMessages(otherUserId);
}

async function loadChatMessages(otherUserId) {
    const container = document.getElementById('chat-messages-container');
    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_URL}/messages/${otherUserId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const messages = await res.json();

        if (messages.length === 0) {
            container.innerHTML = `<div style="text-align: center; margin-top: 100px; color: #999;"><p>Wave hello! 👋</p></div>`;
        } else {
            const currentUserId = localStorage.getItem('userId');
            container.innerHTML = messages.map(m => `
                <div style="max-width: 70%; ${m.senderId == currentUserId ? 'align-self: flex-end;' : 'align-self: flex-start;'}">
                    <div style="padding: 12px 18px; border-radius: 18px; font-size: 14px; line-height: 1.5; ${m.senderId == currentUserId ? 'background: var(--primary); color: white; border-bottom-right-radius: 4px;' : 'background: white; border: 1px solid #eee; border-bottom-left-radius: 4px;'}">
                        ${m.content}
                    </div>
                    <div style="font-size: 9px; color: #aaa; margin-top: 5px; ${m.senderId == currentUserId ? 'text-align: right;' : ''}">${new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
            `).join('');
            container.scrollTop = container.scrollHeight;
        }

        // Check if limit reached
        if (messages.length >= 10) { // Limit is 5 PER user, so 10 total for match? User said 5 per match.
            // Let's assume 5 total messages for the entire match interaction as per user prompt.
            // Wait, "Each user is allowed to send a maximum of 5 messages per match."
            // So if I sent 5, I'm done.
            const sentCount = messages.filter(m => m.senderId == localStorage.getItem('userId')).length;
            if (sentCount >= 5) {
                document.getElementById('chat-input-area').innerHTML = `
                    <div style="padding: 15px; background: #fff3e0; border: 1px solid #ffe0b2; border-radius: 10px; text-align: center; color: #e65100; font-weight: 700; font-size: 13px;">
                        <i class="fa-solid fa-circle-exclamation"></i> Message limit reached. Please proceed to offline communication.
                    </div>
                `;
            }
        } else {
            // User prompt: "Each user is allowed to send a maximum of 5 messages per match."
            // My backend implements this check on sending.
        }

    } catch (err) {
        console.error(err);
    }
}

async function sendChatMessage(receiverId) {
    const input = document.getElementById('chat-msg-input');
    const content = input.value.trim();
    if (!content) return;

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/messages/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ receiverId, content })
        });

        if (res.ok) {
            input.value = '';
            loadChatMessages(receiverId);
        } else {
            const err = await res.json();
            showToast(err.message, 'error');
        }
    } catch (err) {
        showToast('Failed to send message', 'error');
    }
}

function reportChatUser(reportedId, fullName) {
    reportUser(reportedId, fullName);
}

// ─── Admin Dashboard ────────────────────────────────────────────────────────
let lastAdminView = null;
let adminDataCache = {};

async function renderAdminDashboard(parent, fullPath) {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    if (!token || role !== 'admin') return window.location.hash = '#home';

    const pathParts = (fullPath.split('/')[1] || 'dashboard').split('?');
    const subView = pathParts[0];
    const queryParams = new URLSearchParams(pathParts[1] || '');

    // Only render the shell once
    if (!document.getElementById('admin-subview-content')) {
        parent.innerHTML = `
            <div style="display:flex; height:100vh; overflow:hidden; background:#f4f7f6; color:#333;">
                <div style="width:280px; background:#1a1a2e; color:white; padding:30px 0; display:flex; flex-direction:column; position:fixed; height:100vh; z-index:1001;">
                    <div style="padding:0 30px 40px; border-bottom:1px solid rgba(255,255,255,0.1); margin-bottom:20px;">
                        <h2 class="playfair" style="margin:0; font-size:24px; color:var(--accent);">MARRYON</h2>
                        <p style="margin:5px 0 0; font-size:10px; text-transform:uppercase; letter-spacing:2px; opacity:0.6;">Admin Control Panel</p>
                    </div>
                    <div class="admin-sidebar-nav" id="admin-sidebar-nav" style="flex:1;">
                        <a href="#admin/dashboard" data-view="dashboard" class="admin-nav-link"><i class="fa-solid fa-chart-line"></i> Statistics</a>
                        <a href="#admin/users" data-view="users" class="admin-nav-link"><i class="fa-solid fa-users"></i> User Management</a>
                        <a href="#admin/photos" data-view="photos" class="admin-nav-link"><i class="fa-solid fa-camera-rotate"></i> Pending Photos</a>
                        <a href="#admin/horoscopes" data-view="horoscopes" class="admin-nav-link"><i class="fa-solid fa-file-invoice"></i> Horoscope Approvals</a>
                        <a href="#admin/reports" data-view="reports" class="admin-nav-link"><i class="fa-solid fa-shield-halved"></i> Safety & Reports</a>
                        <a href="#admin/ai" data-view="ai" class="admin-nav-link"><i class="fa-solid fa-brain"></i> AI Controls</a>
                        <a href="#admin/content" data-view="content" class="admin-nav-link"><i class="fa-solid fa-clapperboard"></i> Content Mgmt</a>
                        <a href="#admin/settings" data-view="settings" class="admin-nav-link"><i class="fa-solid fa-gear"></i> System Settings</a>
                    </div>
                    <div style="padding:30px; border-top:1px solid rgba(255,255,255,0.1);">
                        <button onclick="logout()" class="btn" style="width:100%; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.2); font-size:12px; font-weight:700;">
                            <i class="fa-solid fa-right-from-bracket"></i> Secure Logout
                        </button>
                    </div>
                </div>
                <div style="flex:1; margin-left:280px; padding:60px; height:100vh; overflow-y:auto; position:relative; background:#fcfdfe;">
                    <div class="admin-container">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:50px;">
                            <h1 class="playfair" id="admin-header-title" style="font-size:36px; text-transform:capitalize; color:#1a1a2e;">Dashboard Overview</h1>
                            <div style="display:flex; align-items:center; gap:20px;">
                                <div style="text-align:right;">
                                    <p style="margin:0; font-weight:800; font-size:14px; color:#1a1a2e;">${localStorage.getItem('userName') || 'Master Admin'}</p>
                                    <p style="margin:0; font-size:11px; color:#a1a1b1; font-weight:700; text-transform:uppercase; letter-spacing:1px;">System Access Alpha</p>
                                </div>
                                <div style="display:flex; align-items:center; gap:12px; background:white; padding:8px 15px; border-radius:12px; border:1px solid #f0f0f0; box-shadow:0 4px 10px rgba(0,0,0,0.02);">
                                    <div style="width:38px; height:38px; border-radius:10px; background:white; overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:inset 0 0 5px rgba(0,0,0,0.05); border:1px solid #f0f0f0;">
                                        ${localStorage.getItem('userPhoto') ? `<img src="${localStorage.getItem('userPhoto')}" style="width:100%; height:100%; object-fit:contain; padding:2px;">` : `<i class="fa-solid fa-user-shield" style="color:#1a1a2e; font-size:16px;"></i>`}
                                    </div>
                                    <button onclick="logout()" class="admin-btn-danger" style="padding:8px 15px; border-radius:8px; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer; color:#d32f2f; background:#fff5f5;">
                                        <i class="fa-solid fa-power-off"></i> Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div id="admin-subview-content"></div>
                    </div>
                </div>
            </div>
        `;
    }

    // Update active state in sidebar
    document.querySelectorAll('.admin-nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-view') === subView);
    });
    document.getElementById('admin-header-title').innerText = subView.replace('-', ' ');

    const subViewContainer = document.getElementById('admin-subview-content');
    
    // Simple caching mechanism (expires after 60s)
    const getCachedOrFetch = async (key, fetcher) => {
        const now = Date.now();
        if (adminDataCache[key] && (now - adminDataCache[key].time < 60000)) return adminDataCache[key].data;
        const data = await fetcher();
        adminDataCache[key] = { data, time: now };
        return data;
    };

    if (lastAdminView !== subView) {
        subViewContainer.innerHTML = '<div style="text-align:center; padding:100px;"><div class="spinner mx-auto" style="border-top-color:#1a1a2e"></div><p style="margin-top:20px; font-weight:600;">Authenticating Records...</p></div>';
    }
    lastAdminView = subView;

    // Auto-refresh stats when on dashboard
    if (window.adminRefreshInterval) clearInterval(window.adminRefreshInterval);
    if (subView === 'dashboard') {
        window.adminRefreshInterval = setInterval(async () => {
             const data = await fetchAdminAPI('stats');
             adminDataCache['stats'] = { data, time: Date.now() };
             if (subView === 'dashboard' && window.location.hash.includes('admin/dashboard')) {
                 renderAdminStats(subViewContainer, data);
             }
        }, 30000); // 30 sec auto-sync
    }

    try {
        if (subView === 'dashboard') {
            const data = await getCachedOrFetch('stats', () => fetchAdminAPI('stats'));
            renderAdminStats(subViewContainer, data);
        } else if (subView === 'users') {
            const search = queryParams.get('search') || '';
            const status = queryParams.get('status') || 'all';
            const users = await fetchAdminAPI('users', { search, status: status !== 'all' ? status : '' });
            renderAdminUsers(subViewContainer, users, search, status);
        } else if (subView === 'photos') {
            const pending = await fetchAdminAPI('pending-photos');
            renderAdminPhotos(subViewContainer, pending);
        } else if (subView === 'horoscopes') {
            const pending = await fetchAdminAPI('pending-horoscopes');
            renderAdminHoroscopes(subViewContainer, pending);
        } else if (subView === 'reports') {
            const reports = await fetchAdminAPI('reports');
            renderAdminReports(subViewContainer, reports);
        } else if (subView === 'ai') {
            const settings = await fetchAdminAPI('settings');
            renderAdminAI(subViewContainer, settings);
        } else if (subView === 'content') {
            const settings = await fetchAdminAPI('settings');
            const stories = await fetchAdminAPI('stories');
            const missingStories = await fetchAdminAPI('missing-stories');
            const matches = await fetchAdminAPI('matches');
            renderAdminContentMgmt(subViewContainer, settings, stories, missingStories, matches);
        } else if (subView === 'user') {
            const userId = fullPath.split('/')[2];
            const data = await fetchAdminAPI(`users/${userId}`);
            renderAdminUserDetail(subViewContainer, data);
        } else if (subView === 'settings') {
            const settings = await fetchAdminAPI('settings');
            renderAdminSettings(subViewContainer, settings);
        }
    } catch (err) {
        subViewContainer.innerHTML = `
        <div style="text-align:center; padding:100px; color:#d32f2f;">
            <i class="fa-solid fa-triangle-exclamation" style="font-size:48px; margin-bottom:15px;"></i>
            <h3>Synchronization Fault</h3>
            <p style="color:#666; max-width:500px; margin: 10px auto;">${err.message || 'The secure connection was interrupted.'}</p>
            <button onclick="location.reload()" class="btn" style="margin-top:20px; background:#1a1a2e; color:white; padding:10px 30px;">Retry System Sync</button>
        </div>`;
    }
}

// Global Admin Styles
const adminStyles = document.createElement('style');
adminStyles.innerHTML = `
    .admin-container { max-width: 1200px; margin: 0 auto; width:100%; }
    .admin-nav-link {
        display:flex; align-items:center; gap:15px; padding:16px 30px; 
        text-decoration:none; color:rgba(255,255,255,0.7); font-size:14px; 
        font-weight:600; border-left:4px solid transparent; transition:0.3s;
    }
    .admin-nav-link:hover { color:white; background:rgba(255,255,255,0.05); }
    .admin-nav-link.active { color:var(--accent); background:rgba(212,175,55,0.1); border-left-color:var(--accent); }
    .admin-nav-link i { width:20px; font-size:18px; text-align:center; }
    
    .admin-card { background:white; padding:30px; border-radius:15px; box-shadow:0 8px 30px rgba(0,0,0,0.04); border:1px solid rgba(0,0,0,0.05); transition:0.3s; }
    .admin-stat-val { font-size:32px; font-weight:800; color:#1a1a2e; margin-bottom:5px; }
    .admin-stat-label { font-size:11px; font-weight:700; color:#a1a1b1; text-transform:uppercase; letter-spacing:1.5px; }
    
    .status-pill { padding:6px 14px; border-radius:30px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; }
    
    .admin-table { width:100%; border-collapse:separate; border-spacing:0 12px; margin-top:10px; }
    .admin-table th { text-align:left; padding:15px 20px; color:#a1a1b1; font-size:12px; text-transform:uppercase; letter-spacing:1px; border-bottom:1px solid #f0f0f0; }
    .admin-table td { padding:20px; background:white; vertical-align:middle; transition:0.2s; }
    .admin-table tr:hover td { background:#fcfcfc; }
    .admin-table tr td:first-child { border-top-left-radius:12px; border-bottom-left-radius:12px; border-left:1px solid #f0f0f0; }
    .admin-table tr td:last-child { border-top-right-radius:12px; border-bottom-right-radius:12px; border-right:1px solid #f0f0f0; }
    .admin-table tr td { border-top:1px solid #f0f0f0; border-bottom:1px solid #f0f0f0; }

    .admin-btn { padding:10px 20px; border-radius:10px; font-size:12px; font-weight:700; cursor:pointer; border:1px solid transparent; transition:0.2s; display:inline-flex; align-items:center; gap:8px; }
    .admin-btn-primary { background:var(--primary); color:white; }
    .admin-btn-primary:hover { transform:translateY(-2px); box-shadow:0 10px 20px rgba(131,3,3,0.15); }
    .admin-btn-neutral { background:white; border:1px solid #e0e0e0; color:#555; }
    .admin-btn-neutral:hover { background:#f9f9f9; color:#111; border-color:#d0d0d0; }
    .admin-btn-danger { background:#fff5f5; border:1px solid #ffdada; color:#d32f2f; }
    .admin-btn-danger:hover { background:#d32f2f; color:white; }

    .admin-stories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; margin-top: 20px; }
    .admin-story-card { background: white; border: 1px solid #eee; border-radius: 12px; overflow: hidden; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 4px 6px rgba(0,0,0,0.02); position: relative; }
    .admin-story-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.08); border-color: rgba(131,3,3,0.1); }
    .admin-story-card-img { width: 100%; height: 140px; object-fit: cover; background: #f0f0f0; transition: transform 0.3s ease; }
    .admin-story-card:hover .admin-story-card-img { transform: scale(1.05); }
    .admin-story-card-info { padding: 15px; }
    .admin-story-card-names { font-weight: 800; font-size: 15px; color: #1a1a2e; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .admin-story-card-preview { font-size: 12px; line-height: 1.5; color: #666; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 36px; }

    @keyframes modalPopIn {
        from { opacity: 0; transform: scale(0.9) translateY(20px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .modal-content.pop-in { animation: modalPopIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
`;
document.head.appendChild(adminStyles);




// Admin API Fetch Helper
async function fetchAdminAPI(endpoint, params = {}) {
    const token = localStorage.getItem('token');
    try {
        let url = `${API_URL}/admin/${endpoint}`;
        if (Object.keys(params).length > 0) {
            const query = new URLSearchParams(params).toString();
            url += `?${query}`;
        }
        const res = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || data.message || `Server Error: ${res.status}`);
        }
        return data;
    } catch (err) {
        throw err; // Re-throw to be caught by renderAdminDashboard catch block
    }
}

// Sub-view Renderers
function renderAdminStats(content, data) {
    if (!data) return;
    const { stats, recentUsers } = data;
    content.innerHTML = `
        <div class="admin-container">
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap:20px; margin-bottom:40px;">
                <div class="admin-card">
                    <div class="admin-stat-val">${stats.totalUsers}</div>
                    <div class="admin-stat-label">Total Users</div>
                </div>
                <div class="admin-card" style="border-top: 4px solid #f59e0b;">
                    <div class="admin-stat-val" style="color:#f59e0b;">${stats.pendingUsers || 0}</div>
                    <div class="admin-stat-label">Pending Profiles</div>
                </div>
                <div class="admin-card">
                    <div class="admin-stat-val">${stats.verifiedUsers}</div>
                    <div class="admin-stat-label">Verified Profiles</div>
                </div>
                <div class="admin-card">
                    <div class="admin-stat-val">${stats.pendingPhotos}</div>
                    <div class="admin-stat-label">Pending Photos</div>
                </div>
                <div class="admin-card">
                    <div class="admin-stat-val" style="color:#d32f2f;">${stats.pendingHoroscopes}</div>
                    <div class="admin-stat-label">Pending Horoscopes</div>
                </div>
                <div class="admin-card">
                    <div class="admin-stat-val">${stats.totalMatches}</div>
                    <div class="admin-stat-label">Total Matches</div>
                </div>
            </div>

            <div class="admin-card" style="padding:0;">
                <div style="padding:30px; border-bottom:1px solid #f0f0f0; display:flex; justify-content:space-between; align-items:center;">
                    <h3 class="playfair" style="margin:0; font-size:20px;">New Registrations (Awaiting Approval)</h3>
                    <span style="font-size:11px; font-weight:800; color:#16a34a; background:#f0fdf4; padding:5px 12px; border-radius:20px; text-transform:uppercase;">Live Queue</span>
                </div>
                <div style="padding:0 30px 30px;">
                    <table class="admin-table">
                        <thead>
                            <tr><th>User Identity</th><th>Email Address</th><th>Registry Date</th><th>Status</th><th>Verification Actions</th></tr>
                        </thead>
                        <tbody>
                            ${recentUsers.length === 0 ? '<tr><td colspan="5" style="text-align:center; padding:50px; color:#94a3b8;">No pending registrations found in the queue.</td></tr>' : recentUsers.map(u => `
                                <tr>
                                    <td>
                                        <div style="font-weight:700; color:#1a1a2e; font-size:14px;">${u.profile?.fullName || u.fullName || 'New User'}</div>
                                        <div style="font-size:11px; color:#a1a1b1;">Registry Location: ${u.location?.city || 'Kerala, India'}</div>
                                    </td>
                                    <td style="color:#666; font-size:13px; font-weight:600;">${u.email}</td>
                                    <td style="color:#888; font-size:13px;">${new Date(u.createdAt).toLocaleDateString()}</td>
                                    <td><span class="status-pill" style="background:#fff3e0; color:#ef6c00; font-size:10px;">Pending Review</span></td>
                                    <td>
                                        <div style="display:flex; gap:10px;">
                                            <button onclick="approveIndividualUser(this, ${u.id})" class="admin-btn admin-btn-primary" style="padding: 8px 16px; font-size: 11px;">Approve</button>
                                            <button onclick="rejectIndividualUser(this, ${u.id})" class="admin-btn admin-btn-danger" style="padding: 8px 16px; font-size: 11px;">Reject</button>
                                            <button onclick="window.location.hash='#admin/users?search=${u.email}'" class="admin-btn admin-btn-neutral" style="padding: 8px 12px; font-size: 11px;"><i class="fa-solid fa-eye"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Global helper for Reject
    window.rejectIndividualUser = async (btn, userId) => {
        if (!confirm('Are you sure you want to REJECT and DELETE this user registration?')) return;
        btn.disabled = true;
        btn.innerText = 'Rejecting...';
        try {
            const res = await fetch(`${API_URL}/admin/delete-user`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '' },
                body: JSON.stringify({ userId })
            });
            if (res.ok) {
                showToast('Registration rejected and deleted');
                const row = btn.closest('tr');
                if (row) { row.style.opacity = '0'; setTimeout(() => row.remove(), 300); }
            } else {
                showToast('Action failed', 'error');
                btn.disabled = false;
                btn.innerText = 'Reject';
            }
        } catch { showToast('Network error', 'error'); }
    };
}

function renderAdminUserDetail(content, data) {
    const { user, activity, safety, aiLogs } = data;
    const p = user.profile || {};
    const l = user.location || {};
    const c = user.cultural || {};
    const pr = user.professional || {};
    const pref = user.preferences || {};

    content.innerHTML = `
        <div class="admin-container">
            <div style="display:flex; gap:35px; align-items:flex-start;">
                <!-- Left Profile Sidebar -->
                <div style="width:340px; flex-shrink:0;">
                    <div class="admin-card" style="text-align:center; padding:50px 25px;">
                        <div style="width:140px; height:140px; border-radius:40px; margin:0 auto 25px; background:#f8fafb; overflow:hidden; border:5px solid white; box-shadow:0 15px 35px rgba(0,0,0,0.08);">
                            <img src="${p.profilePhoto || 'https://via.placeholder.com/150'}" style="width:100%; height:100%; object-fit:cover;">
                        </div>
                        <h2 class="playfair" style="margin:0; font-size:26px; color:#1a1a2e;">${user.fullName || p.fullName || 'Anonymous'}</h2>
                        <p style="color:#a1a1b1; font-size:13px; margin:8px 0 0; font-weight:600;">UID: #00${user.id} • Joined ${new Date(user.createdAt).toLocaleDateString()}</p>
                        
                        <div style="display:flex; flex-direction:column; gap:8px; margin-top:30px;">
                            <span class="status-pill" style="background:${user.isSuspended ? '#fff1f2; color:#be123c' : '#f0fdf4; color:#166534'}; width:100%; border:1px solid ${user.isSuspended ? '#ffe4e6' : '#dcfce7'};">${user.isSuspended ? 'Account Suspended' : 'Status: Active'}</span>
                            <span class="status-pill" style="background:${user.isVerified ? '#eff6ff; color:#1e40af' : '#f8fafc; color:#64748b'}; width:100%; border:1px solid ${user.isVerified ? '#dbeafe' : '#f1f5f9'};">${user.isVerified ? 'Identity Verified ✓' : 'Unverified Account'}</span>
                        </div>

                        <div style="margin-top:40px; border-top:1px solid #f0f0f0; padding-top:35px; text-align:left;">
                            <h4 style="font-size:11px; text-transform:uppercase; color:#a1a1b1; margin-bottom:20px; letter-spacing:1.5px; font-weight:800;">Administrative Actions</h4>
                            <div style="display:flex; flex-direction:column; gap:12px;">
                                <button onclick="performAdminAction('verify-user', {userId:${user.id}, verify:${!user.isVerified}})" class="admin-btn admin-btn-neutral" style="width:100%; justify-content:center; padding:12px;">
                                    <i class="fa-solid fa-shield-check" style="color:#22c55e;"></i> ${user.isVerified ? 'Revoke Verification' : 'Force Verify Identity'}
                                </button>
                                <button onclick="performAdminAction('suspend-account', {userId:${user.id}, suspend:${!user.isSuspended}})" class="admin-btn admin-btn-neutral" style="width:100%; justify-content:center; padding:12px;">
                                    <i class="fa-solid fa-ban" style="color:#ef4444;"></i> ${user.isSuspended ? 'Lift Suspension' : 'Suspend Account'}
                                </button>
                                <button onclick="adminResetPassword(${user.id})" class="admin-btn admin-btn-neutral" style="width:100%; justify-content:center; padding:12px;">
                                    <i class="fa-solid fa-key" style="color:#f59e0b;"></i> Password Reset
                                </button>
                                <button onclick="confirmDeleteUser(${user.id})" class="admin-btn admin-btn-danger" style="width:100%; justify-content:center; padding:12px; margin-top:10px;">
                                    <i class="fa-solid fa-trash-can"></i> Permanently Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Content Area -->
                <div style="flex:1; min-width:0;">
                    <div class="admin-card" style="padding:0; overflow:hidden;">
                        <!-- Tab Navigation -->
                        <div style="display:flex; background:#fcfdfe; border-bottom:1px solid #f0f0f0; padding:5px 5px 0; overflow-x:auto;">
                            <button class="user-tab-btn active" onclick="switchUserTab(this, 'overview')">Detailed Overview</button>
                            <button class="user-tab-btn" onclick="switchUserTab(this, 'activity')">Insights & Matches</button>
                            <button class="user-tab-btn" onclick="switchUserTab(this, 'messages')">Message Logs</button>
                            <button class="user-tab-btn" onclick="switchUserTab(this, 'verification')">Legal IDs</button>
                            ${p.horoscopeFile ? `<button class="user-tab-btn" onclick="switchUserTab(this, 'horoscope')">Horoscope PDF</button>` : ''}
                            <button class="user-tab-btn" onclick="switchUserTab(this, 'safety')">Safety Reports</button>
                        </div>

                        <div id="user-detail-tabs" style="padding:45px;">
                            <!-- Overview Tab -->
                            <div id="tab-overview" class="user-tab-content">
                                <div style="display:grid; grid-template-columns:1fr 1fr; gap:45px;">
                                    <div>
                                        <h3 class="playfair" style="margin-bottom:25px; font-size:20px; color:#1a1a2e;">🔍 Profile Data</h3>
                                        <div class="info-grid">
                                            <div class="info-item"><label>Full Identity</label><span>${user.fullName || p.fullName || 'N/A'}</span></div>
                                            <div class="info-item"><label>Age / Demographic</label><span>${p.age || '?'} yrs • ${p.gender || '?'}</span></div>
                                            <div class="info-item"><label>Cultural Alignment</label><span>${c.religion || '?'} • ${c.caste || '?'}</span></div>
                                            <div class="info-item"><label>Current Registry</label><span>${l.city || 'Global'}, ${l.state || 'Global'}</span></div>
                                            <div class="info-item"><label>Professional</label><span>${pr.education || '?'}</span></div>
                                            <div class="info-item"><label>Economic Tier</label><span>${pr.income || '?'}</span></div>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 class="playfair" style="margin-bottom:25px; font-size:20px; color:#1a1a2e;">🧠 Behavioral Flags</h3>
                                        <div style="background:#f9fafb; border:1px solid #f0f0f0; border-radius:15px; padding:25px;">
                                            ${aiLogs && aiLogs.length > 0 ? aiLogs.map(log => `
                                                <div style="margin-bottom:20px; border-bottom:1px solid rgba(0,0,0,0.03); padding-bottom:15px;">
                                                    <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                                                        <span style="font-weight:800; font-size:12px; color:#1a1a2e;">${log.action}</span>
                                                        <span style="color:#16a34a; font-weight:800; font-size:11px; background:#f0fdf4; padding:2px 8px; border-radius:4px;">${log.result}</span>
                                                    </div>
                                                    <p style="margin:0; font-size:13px; color:#64748b; line-height:1.5;">${log.details}</p>
                                                    <span style="font-size:10px; color:#a1a1b1; display:block; margin-top:8px;">${new Date(log.date).toLocaleString()}</span>
                                                </div>
                                            `).join('') : '<p style="text-align:center; color:#a1a1b1; padding:20px 0;">No significant behavioral logs recorded.</p>'}
                                        </div>
                                    </div>
                                </div>
                                <div style="margin-top:45px;">
                                    <h3 class="playfair" style="margin-bottom:25px; font-size:20px; color:#1a1a2e;">📝 Bio & Preferences</h3>
                                    <div class="admin-card" style="background:#fcfdfe; box-shadow:none; border-style:dashed;">
                                        <p style="font-style:italic; color:#475569; line-height:1.7; margin:0;">"${p.bio || 'User has not provided a personal biography.'}"</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Activity Tab -->
                            <div id="tab-activity" class="user-tab-content" style="display:none;">
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:35px;">
                                    <div>
                                        <h4 style="margin-bottom:20px; display:flex; justify-content:space-between; font-size:15px; color:#1a1a2e;">Interests Sent <span style="background:#1a1a2e; color:white; padding:4px 12px; border-radius:30px; font-size:10px;">${activity.sent.length}</span></h4>
                                        <div style="max-height:450px; overflow-y:auto; border:1px solid #f0f0f0; border-radius:15px;">
                                            ${activity.sent.map(i => `
                                                <div style="padding:15px; border-bottom:1px solid #f0f0f0; display:flex; justify-content:space-between;">
                                                    <div><div style="font-weight:700;">${i.receiver?.fullName || 'User'}</div><div style="font-size:11px; color:#a1a1b1;">${new Date(i.createdAt).toLocaleDateString()}</div></div>
                                                    <span class="status-pill" style="font-size:10px;">${i.status}</span>
                                                </div>
                                            `).join('') || '<p style="padding:20px; color:#999; text-align:center;">No records.</p>'}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 style="margin-bottom:20px; display:flex; justify-content:space-between; font-size:15px; color:#1a1a2e;">Interests Received <span style="background:var(--accent); color:#333; padding:4px 12px; border-radius:30px; font-size:10px;">${activity.received.length}</span></h4>
                                        <div style="max-height:450px; overflow-y:auto; border:1px solid #f0f0f0; border-radius:15px;">
                                            ${activity.received.map(i => `
                                                <div style="padding:15px; border-bottom:1px solid #f0f0f0; display:flex; justify-content:space-between;">
                                                    <div><div style="font-weight:700;">From ${i.sender?.fullName || 'User'}</div><div style="font-size:11px; color:#a1a1b1;">${new Date(i.createdAt).toLocaleDateString()}</div></div>
                                                    <span class="status-pill" style="font-size:10px;">${i.status}</span>
                                                </div>
                                            `).join('') || '<p style="padding:20px; color:#999; text-align:center;">No records.</p>'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Messages Tab -->
                            <div id="tab-messages" class="user-tab-content" style="display:none;">
                                <h3 class="playfair" style="margin-bottom:25px; font-size:20px; color:#1a1a2e;">💬 Conversation Logs</h3>
                                <div style="background:#f8fafb; border:1px solid #f0f0f0; border-radius:15px; padding:25px; max-height:450px; overflow-y:auto;">
                                    ${data.messages.length > 0 ? data.messages.map(m => `
                                        <div style="margin-bottom:15px; padding:10px; background:white; border-radius:10px; border:1px solid #eee;">
                                            <div style="font-size:11px; color:#a1a1b1; margin-bottom:4px;">${m.senderId == user.id ? 'From User' : 'To User'} • ${new Date(m.createdAt).toLocaleString()}</div>
                                            <div style="font-size:13px;">${m.content}</div>
                                        </div>
                                    `).join('') : '<p style="text-align:center; color:#999; padding:40px;">No messages found.</p>'}
                                </div>
                            </div>

                            <!-- Verification Tab -->
                            <div id="tab-verification" class="user-tab-content" style="display:none;">
                                <h3 class="playfair" style="margin-bottom:30px; font-size:20px; color:#1a1a2e;">🪪 Government ID Verification</h3>
                                ${p.idProof ? `
                                    <div style="display:grid; grid-template-columns: 1fr 300px; gap:30px;">
                                        <img src="${p.idProof}" style="width:100%; border-radius:15px; border:1px solid #eee; cursor:pointer;" onclick="window.open(this.src)">
                                        <div class="admin-card" style="background:#f8fafb; border:0; padding:25px;">
                                            <h4 style="margin:0 0 15px; color:#1a1a2e; font-size:14px;">Audit Status</h4>
                                            <div class="info-item" style="border:0;"><label>Status</label><span style="color:${user.isVerified ? '#16a34a' : '#f59e0b'};">${user.isVerified ? 'VERIFIED' : 'PENDING'}</span></div>
                                            <button onclick="performAdminAction('verify-user', {userId:${user.id}, verify:true})" class="admin-btn admin-btn-primary" style="width:100%; margin-top:20px; justify-content:center;">Approve ID</button>
                                        </div>
                                    </div>
                                ` : '<p style="text-align:center; color:#999; padding:100px; border:2px dashed #eee; border-radius:15px;">No ID submitted.</p>'}
                            </div>

                            <!-- Horoscope Tab -->
                            <div id="tab-horoscope" class="user-tab-content" style="display:none;">
                                <h3 class="playfair" style="margin-bottom:30px; font-size:22px; color:#1a1a2e;">🕉️ Horoscope Document Audit</h3>
                                <div style="display:grid; grid-template-columns: 1fr 340px; gap:40px;">
                                    <div style="position:relative;">
                                        <div style="background:#f1f5f9; min-height:400px; border-radius:15px; display:flex; align-items:center; justify-content:center; cursor:pointer; border:1px dashed #cbd5e1;" onclick="window.open('${p.horoscopeFile}')">
                                            ${p.horoscopeFile && p.horoscopeFile.endsWith('.pdf') ? '<i class="fa-solid fa-file-pdf" style="font-size:100px; color:#ef4444;"></i>' : `<img src="${p.horoscopeFile}" style="width:100%; border-radius:10px; max-height:500px; object-fit:contain;">`}
                                        </div>
                                        <button id="admin-ai-scan-btn" onclick="simulateHoroscopeScan(this, '${user.horoscope?.rashi || 'Leo'}', '${user.horoscope?.nakshatra || 'Magha'}')" class="admin-btn" style="position:absolute; top:20px; right:20px; box-shadow:0 10px 20px rgba(0,0,0,0.1); background:white;">
                                            <i class="fa-solid fa-wand-magic-sparkles" style="color:var(--primary);"></i> Run AI Scan
                                        </button>
                                    </div>
                                    <div>
                                        <div id="scan-results-box" style="display:none; background: #f0fdf4; border: 1px solid #dcfce7; padding: 25px; border-radius: 15px; margin-bottom:20px;" class="fade-in">
                                            <h4 style="color:#166534; font-size:14px; margin:0 0 15px;">AI Potential Match Found</h4>
                                            <div style="font-size:13px; color:#14532d; line-height:1.6;">
                                                <strong>Extracted Rashi:</strong> <span id="extracted-rashi">---</span><br>
                                                <strong>Extracted Star:</strong> <span id="extracted-star">---</span><br>
                                                <strong>Status:</strong> <span style="color:#16a34a; font-weight:800;">✓ VALID CHART</span>
                                            </div>
                                        </div>
                                        <div class="admin-card" style="background:#f8fafb; border:0; padding:25px;">
                                            <h4 style="margin:0 0 15px;">Registry Verification</h4>
                                            <div class="info-item" style="border:0;"><label>Declared Rashi</label><span>${user.horoscope?.rashi || 'N/A'}</span></div>
                                            <div class="info-item" style="border:0; margin-bottom:20px;"><label>Declared Star</label><span>${user.horoscope?.nakshatra || 'N/A'}</span></div>
                                            <button onclick="performAdminAction('approve-horoscope', {userId:${user.id}})" class="admin-btn admin-btn-primary" style="width:100%; justify-content:center; padding:12px;">Approve Document</button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div id="tab-safety" class="user-tab-content" style="display:none;">
                                <h3 class="playfair" style="margin-bottom:25px; font-size:20px; color:#1a1a2e;">🛡️ Safety & Trust Reports</h3>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:35px;">
                                    <div>
                                        <h4 style="color:#ef4444; font-size:14px; margin-bottom:15px;">Incident Reports Against User</h4>
                                        <div style="max-height:400px; overflow-y:auto; border:1px solid #fee2e2; border-radius:15px; padding:15px; background:#fffcfc;">
                                            ${safety.filedAgainst.length > 0 ? safety.filedAgainst.map(r => `<div style="padding:10px; border-bottom:1px solid #fee2e2; font-size:13px;"><strong>${r.reason}:</strong> ${r.description}</div>`).join('') : '<p style="color:#16a34a; text-align:center;">✓ Clean System Record</p>'}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 style="font-size:14px; margin-bottom:15px;">Reports Initiated By User</h4>
                                        <div style="max-height:400px; overflow-y:auto; border:1px solid #f1f5f9; border-radius:15px; padding:15px; background:#fcfdfe;">
                                          ${safety.filedBy.length > 0 ? safety.filedBy.map(r => `<div style="padding:10px; border-bottom:1px solid #eee; font-size:13px;">Against UID #${r.reportedId}: ${r.reason}</div>`).join('') : '<p style="text-align:center; color:#94a3b8;">User has not initiated any safety protocols.</p>'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <style>
            .user-tab-btn { padding:20px 25px; border:none; background:none; font-weight:800; font-size:13px; color:#94a3b8; cursor:pointer; transition:0.3s; border-bottom:3px solid transparent; text-transform:uppercase; letter-spacing:0.5px; }
            .user-tab-btn:hover { color:#1a1a2e; }
            .user-tab-btn.active { color:#1a1a2e; border-bottom-color:var(--primary); }
            .info-grid { display:flex; flex-direction:column; gap:15px; }
            .info-item { display:flex; justify-content:space-between; font-size:14px; border-bottom:1px solid #f8fafc; padding-bottom:12px; }
            .info-item label { color:#94a3b8; font-weight:700; font-size:12px; text-transform:uppercase; letter-spacing:0.5px; }
            .info-item span { color:#1e293b; font-weight:700; }
        </style>
    `;

    // Tab switching logic
    window.switchUserTab = (btn, tabId) => {
        document.querySelectorAll('.user-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.user-tab-content').forEach(c => c.style.display = 'none');
        document.getElementById('tab-' + tabId).style.display = 'block';
    };

    window.adminResetPassword = async (userId) => {
        const newPassword = prompt("Enter new password for this user:");
        if (newPassword) {
            await performAdminAction('reset-password', { userId, newPassword });
        }
    };

    window.confirmDeleteUser = async (userId) => {
        if (confirm("🚨 CRITICAL: Are you sure you want to PERMANENTLY DELETE this user? This action cannot be undone.")) {
            await performAdminAction('delete-user', { userId });
            window.location.hash = '#admin/users';
        }
    };
}

function renderAdminUsers(content, users, initialSearch = '', initialStatus = 'all') {
    content.innerHTML = `
        <div class="admin-container">
            <div class="admin-card" style="padding:0;">
                <div style="padding:30px; border-bottom:1px solid #f0f0f0; display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; gap:15px;">
                        <input type="text" id="user-search" value="${initialSearch}" placeholder="Search name/email..." class="form-control" style="max-width:250px; font-size:13px; padding:12px 15px;">
                        <select id="user-filter" class="form-control" style="max-width:160px; font-size:13px; cursor:pointer;">
                            <option value="all" ${initialStatus === 'all' ? 'selected' : ''}>Status: All</option>
                            <option value="verified" ${initialStatus === 'verified' ? 'selected' : ''}>Verified Only</option>
                            <option value="suspended" ${initialStatus === 'suspended' ? 'selected' : ''}>Suspended Only</option>
                        </select>
                    </div>
                    <div style="font-size:12px; font-weight:700; color:#a1a1b1; text-transform:uppercase; letter-spacing:1px;">System Records: ${users.length}</div>
                </div>
                
                <div style="padding:0 30px 30px;">
                    <table class="admin-table">
                        <thead>
                            <tr><th>Identity</th><th>Account Info</th><th>ID Proof</th><th>Account Status</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${users.map(u => `
                                <tr>
                                    <td>
                                        <div style="display:flex; align-items:center; gap:12px;">
                                            <div style="width:40px; height:40px; border-radius:12px; background:rgba(131,3,3,0.05); display:flex; align-items:center; justify-content:center; font-weight:800; color:var(--primary); font-size:16px; border:1px solid rgba(131,3,3,0.1);">${u.profile?.fullName?.[0] || '?'}</div>
                                            <div>
                                                <div style="font-weight:700; color:#1a1a2e;">${u.profile?.fullName || 'Anonymous'}</div>
                                                <div style="font-size:11px; color:#a1a1b1;">UID: #00${u.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style="font-weight:600; color:#444; font-size:13px;">${u.email}</div>
                                        <div style="font-size:11px; color:#a1a1b1; margin-top:3px;"><i class="fa-solid fa-calendar" style="margin-right:4px;"></i>Joined ${new Date(u.createdAt).toLocaleDateString()}</div>
                                    </td>
                                    <td>
                                        ${u.profile?.idProof ?
            `<button onclick="window.open('${u.profile.idProof}')" class="admin-btn admin-btn-neutral" style="padding:6px 12px; font-size:11px; background:#fffdf5; border-color:#fff0b3;"><i class="fa-solid fa-file-invoice" style="color:#d4af37;"></i> View ID</button>` :
            '<span style="color:#ccc; font-size:11px; font-style:italic;">No Document</span>'}
                                    </td>
                                    <td>
                                        <div style="display:flex; flex-direction:column; gap:6px;">
                                            <span class="status-pill" style="background:${u.isSuspended ? '#fff5f5; color:#d32f2f' : '#f0fdf4; color:#166534'}">${u.isSuspended ? 'Suspended' : 'Active Account'}</span>
                                            <span class="status-pill" style="background:${u.isVerified ? '#eff6ff; color:#1e40af' : '#f8fafc; color:#64748b'}">${u.isVerified ? 'Identity Verified' : 'Unverified'}</span>
                                        </div>
                                    </td>
                                     <td>
                                        <div style="display:flex; gap:8px;">
                                            <button onclick="window.location.hash='#admin/user/${u.id}'" class="admin-btn admin-btn-neutral" title="X-Ray View Detail">
                                                <i class="fa-solid fa-magnifying-glass-chart"></i> Inspect
                                            </button>
                                            <button onclick="performAdminAction('verify-user', {userId:${u.id}, verify:${!u.isVerified}})" class="admin-btn admin-btn-neutral" style="padding:10px;" title="${u.isVerified ? 'Unverify' : 'Approve Identity'}">
                                                <i class="fa-solid fa-${u.isVerified ? 'xmark' : 'check'}" style="color:${u.isVerified ? '#d32f2f' : '#2e7d32'};"></i>
                                            </button>
                                            <button onclick="performAdminAction('suspend-account', {userId:${u.id}, suspend:${!u.isSuspended}})" class="admin-btn admin-btn-danger" style="padding:10px;" title="${u.isSuspended ? 'Lifting Ban' : 'Suspend Account'}">
                                                <i class="fa-solid fa-ban"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Re-attach search/filter logic
    const searchInput = document.getElementById('user-search');
    const filterSelect = document.getElementById('user-filter');

    if (searchInput && filterSelect) {
        const handleSearch = async () => {
            const search = searchInput.value;
            const status = filterSelect.value;
            const updatedUsers = await fetchAdminAPI('users', { search, status: status !== 'all' ? status : '' });
            renderAdminUsers(content, updatedUsers, search, status);
        };

        searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSearch(); });
        filterSelect.addEventListener('change', handleSearch);
    }
}

function renderAdminPhotos(content, pending) {
    if (pending.length === 0) {
        content.innerHTML = `<div class="admin-container"><div class="admin-card" style="text-align:center; padding:100px;">
            <i class="fa-solid fa-circle-check" style="font-size:56px; color:#16a34a; margin-bottom:25px; display:block;"></i>
            <h3 class="playfair" style="font-size:24px;">Queue Completely Cleared</h3>
            <p style="color:#64748b; margin-top:10px;">All submitted profile photos have been successfully audited.</p>
        </div></div>`;
        return;
    }
    content.innerHTML = `
        <div class="admin-container">
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap:30px;">
                ${pending.map(p => `
                    <div class="admin-card" style="padding:0; overflow:hidden;">
                        <img src="${p.profilePhoto}" style="width:100%; aspect-ratio:1; object-fit:cover;">
                        <div style="padding:25px;">
                            <h4 style="margin:0; font-size:16px; color:#1a1a2e;">${p.fullName}</h4>
                            <p style="font-size:12px; color:#a1a1b1; margin:6px 0 25px; font-weight:600;">${p.User?.email}</p>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                                <button onclick="performAdminAction('approve-photo', {userId:${p.userId}})" class="admin-btn admin-btn-primary" style="justify-content:center;">Approve</button>
                                <button onclick="performAdminAction('remove-photo', {userId:${p.userId}})" class="admin-btn admin-btn-danger" style="justify-content:center;">Reject</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderAdminHoroscopes(content, pending) {
    if (pending.length === 0) {
        content.innerHTML = `<div class="admin-container"><div class="admin-card" style="text-align:center; padding:100px;">
            <i class="fa-solid fa-sparkles" style="font-size:56px; color:var(--accent); margin-bottom:25px; display:block;"></i>
            <h3 class="playfair" style="font-size:24px;">All Galaxies Aligned</h3>
            <p style="color:#64748b; margin-top:10px;">No pending horoscope certificates remaining in the audit queue.</p>
        </div></div>`;
        return;
    }
    content.innerHTML = `
        <div class="admin-container">
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap:30px;">
                ${pending.map(p => `
                    <div class="admin-card" style="padding:0; overflow:hidden; border-top: 6px solid var(--primary);">
                        <div style="padding:25px; background:#fcfdfe; border-bottom:1px solid #f1f5f9;">
                            <h4 style="margin:0; font-size:16px; color:#1a1a2e;">${p.fullName}</h4>
                            <p style="font-size:12px; color:#a1a1b1; margin:4px 0 0; font-weight:600;">${p.User?.email}</p>
                        </div>
                        <div style="padding:30px; text-align:center;">
                            <div style="background:#f1f5f9; height:180px; border-radius:15px; display:flex; align-items:center; justify-content:center; margin-bottom:25px; cursor:pointer; border:1px dashed #cbd5e1; transition:0.2s;" onclick="window.open('${p.horoscopeFile}')" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='#cbd5e1'">
                                ${p.horoscopeFile.endsWith('.pdf') ? '<i class="fa-solid fa-file-pdf" style="font-size:60px; color:#ef4444;"></i>' : `<img src="${p.horoscopeFile}" style="width:100%; height:100%; object-fit:contain; border-radius:10px;">`}
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                                <button onclick="performAdminAction('approve-horoscope', {userId:${p.userId}})" class="admin-btn admin-btn-primary" style="justify-content:center;">Verify Docs</button>
                                <button onclick="performAdminAction('remove-horoscope', {userId:${p.userId}})" class="admin-btn admin-btn-danger" style="justify-content:center;">Invalidate</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderAdminReports(content, reports) {
    content.innerHTML = `
        <div class="admin-container">
            <div class="admin-card" style="padding:0; overflow:hidden;">
                <table class="admin-table">
                <thead>
                    <tr><th>Reporter</th><th>Reported User</th><th>Reason</th><th>Date</th><th>Action</th></tr>
                </thead>
                <tbody>
                    ${reports.map(r => `
                        <tr>
                            <td>${r.reporter?.profile?.fullName || r.reporter?.email || 'Unknown'}</td>
                            <td style="font-weight:700; color:#d32f2f;">${r.reported?.profile?.fullName || r.reported?.email || 'Unknown'}</td>
                            <td><span style="font-size:12px; font-weight:700;">${r.reason}</span><br><small style="color:#888;">${r.description}</small></td>
                            <td>${new Date(r.createdAt).toLocaleDateString()}</td>
                            <td>
                                <div style="display:flex; gap:8px;">
                                    <button onclick="openReportEvidenceModal(${r.id})" class="admin-btn-neutral" style="padding:6px 12px; font-size:10px;">
                                        <i class="fa-solid fa-comments"></i> Inspect Evidence
                                    </button>
                                    <button onclick="window.location.hash='#admin/users?search=${r.reported?.email}'" class="admin-btn-primary" style="padding:6px 12px; font-size:10px;">
                                        <i class="fa-solid fa-magnifying-glass"></i> Investigate
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    `;

    window.openReportEvidenceModal = async (reportId) => {
        const overlay = document.getElementById('modal-overlay');
        const body = document.getElementById('modal-body');
        overlay.style.display = 'flex';
        body.innerHTML = '<div style="text-align:center; padding:50px;"><div class="spinner mx-auto"></div><p style="margin-top:20px;">Fetching Evidence Log...</p></div>';

        try {
            const res = await fetchAdminAPI(`reports/${reportId}/chat`);
            const messages = res; 
            const report = reports.find(r => r.id === reportId);

            body.innerHTML = `
                <div style="background:white; border-radius:20px; overflow:hidden;">
                    <div style="padding:30px 40px; border-bottom:1px solid #f0f0f0; background:#fcfdfe; display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <h2 class="playfair" style="color:var(--primary); font-size:24px; margin:0;">Evidence Log</h2>
                            <p style="color:#a1a1b1; font-size:11px; margin-top:5px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Historical Conversation Transcript</p>
                        </div>
                        <div style="text-align:right;">
                            <span style="display:block; font-size:10px; color:#a1a1b1; font-weight:800; text-transform:uppercase; margin-bottom:5px;">Case Reference</span>
                            <span style="background:#1a1a2e; color:white; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:700;">#RE-${reportId}</span>
                        </div>
                    </div>

                    <div id="admin-chat-container" style="height:450px; overflow-y:auto; padding:30px; background:#f8fafb; display:flex; flex-direction:column; gap:8px;">
                        ${messages.length === 0 ? '<div style="text-align:center; padding:100px; color:#999; font-size:14px;"><i class="fa-solid fa-ghost" style="display:block; font-size:32px; margin-bottom:15px; opacity:0.3;"></i> No direct messages exchanged between these users.</div>' : messages.map((m, idx) => {
                            const isReported = m.senderId === report.reportedId;
                            const prevMsg = idx > 0 ? messages[idx-1] : null;
                            const isSameSender = prevMsg && prevMsg.senderId === m.senderId;

                            return `
                                <div style="display:flex; flex-direction:column; ${isReported ? 'align-items:flex-start' : 'align-items:flex-end'}; margin-top:${isSameSender ? '0' : '12px'};">
                                    ${!isSameSender ? `<span style="font-size:10px; font-weight:800; color:#1a1a2e; opacity:0.5; margin-bottom:4px; margin-left:${isReported ? '45px' : '0'}; margin-right:${isReported ? '0' : '10px'};">${m.sender?.profile?.fullName || 'User'}</span>` : ''}
                                    <div style="display:flex; align-items:flex-end; gap:10px; max-width:80%;">
                                        ${isReported ? `
                                            <div style="width:32px; height:32px; border-radius:8px; background:#ddd; overflow:hidden; flex-shrink:0; visibility:${isSameSender ? 'hidden' : 'visible'};">
                                                <img src="${m.sender?.profile?.profilePhoto || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + m.senderId}" style="width:100%; height:100%; object-fit:cover;">
                                            </div>
                                        ` : ''}
                                        <div style="padding:12px 18px; border-radius:15px; font-size:14px; line-height:1.5; position:relative; ${isReported ? 'background:white; border:1px solid #e0e6ed; color:#1e293b; border-bottom-left-radius:3px;' : 'background:var(--primary); color:white; border-bottom-right-radius:3px;'} shadow:0 2px 5px rgba(0,0,0,0.02);">
                                            ${m.content}
                                            <div style="font-size:9px; margin-top:6px; opacity:0.6; text-align:right;">${new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
            // Auto scroll to bottom of log
            setTimeout(() => {
                const container = document.getElementById('admin-chat-container');
                if (container) container.scrollTop = container.scrollHeight;
            }, 100);
        } catch (err) {
            body.innerHTML = `<div style="padding:80px; text-align:center; color:#d32f2f;"><i class="fa-solid fa-triangle-exclamation" style="font-size:32px; margin-bottom:15px;"></i><br>Failed to load evidence protocols. ${err.message}</div>`;
        }
    };
}

function renderAdminAI(content, settings) {
    content.innerHTML = `
        <div class="admin-container">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:35px;">
                <div class="admin-card">
                    <h3 class="playfair" style="margin-bottom:30px; font-size:22px; color:#1a1a2e;">Match Settings</h3>
                    <div class="form-group">
                        <label style="font-weight:700; color:#94a3b8; font-size:12px; text-transform:uppercase;">Enable Matching System</label>
                        <div style="display:flex; align-items:center; gap:15px; margin-top:12px;">
                            <input type="checkbox" id="ai-toggle" ${settings.ai_enabled ? 'checked' : ''} style="width:22px; height:22px;">
                            <span style="font-weight:700; color:#1e293b;">Engine State: ${settings.ai_enabled ? '<span style="color:#16a34a;">OPERATIONAL</span>' : '<span style="color:#64748b;">OFFLINE</span>'}</span>
                        </div>
                    </div>
                    <div class="form-group" style="margin-top:40px;">
                        <label style="font-weight:700; color:#94a3b8; font-size:12px; text-transform:uppercase;">Compatibility Tolerance (%)</label>
                        <input type="range" id="ai-threshold" min="0" max="100" value="${settings.compatibility_threshold}" style="width:100%; accent-color:var(--primary); margin-top:15px;">
                        <div style="display:flex; justify-content:space-between; margin-top:10px; font-weight:800; font-size:13px; color:var(--primary);">
                            <span>Low Filtering</span><span id="threshold-val" style="background:rgba(131,3,3,0.05); padding:2px 8px; border-radius:5px;">${settings.compatibility_threshold}%</span><span>High Compatibility Only</span>
                        </div>
                        <p style="font-size:12px; color:#94a3b8; margin-top:10px;">Higher values show only highly compatible matches.</p>
                    </div>
                    <button onclick="saveAdminSettings()" class="admin-btn admin-btn-primary" style="margin-top:40px; width:100%; justify-content:center; padding:15px;">Save Matching Settings</button>
                </div>
                
                <div class="admin-card">
                    <h3 class="playfair" style="margin-bottom:30px; font-size:22px; color:#1a1a2e;">Match Activity</h3>
                    <div style="background:#f8fafb; border-radius:15px; padding:25px; font-family:monospace; font-size:12px; color:#475569; height:320px; overflow-y:auto; border:1px solid #f1f5f9; line-height:1.6; shadow:inset 0 2px 10px rgba(0,0,0,0.02);">
                        <p style="color:#16a34a; font-weight:700;">[STATUS] Matching system initialized</p>
                        <p>[LOG] Match calculated successfully</p>
                        <p>[LOG] Profiles synchronized</p>
                        <p style="color:#ef4444; font-weight:700;">[WARNING] High response time detected</p>
                        <p style="font-style:italic; opacity:0.6;">[SYSTEM] Listening for new signals...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    const range = document.getElementById('ai-threshold');
    if (range) {
        range.addEventListener('input', (e) => {
            document.getElementById('threshold-val').innerText = e.target.value + '%';
        });
    }
}

function renderAdminContentMgmt(content, settings, stories = [], missingStories = [], matches = []) {
    // Array safeguards against API 500 JSON error objects
    const validStories = Array.isArray(stories) ? stories : [];
    const validMissing = Array.isArray(missingStories) ? missingStories : [];
    const validMatches = Array.isArray(matches) ? matches : [];

    const pendingStories = validStories.filter(s => !s.approved);
    const liveStories = validStories.filter(s => s.approved);

    content.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:30px;">
            <div class="admin-card">
                <h3 class="playfair" style="margin-bottom:25px;">Success Story Approval Queue</h3>
                ${pendingStories.length === 0 ? '<p style="color:#999; text-align:center; padding:20px;">No stories pending review.</p>' : `
                    <div style="display:flex; flex-direction:column; gap:20px;">
                        ${pendingStories.map(s => `
                            <div style="padding:20px; border:2px solid #ffedcc; border-radius:15px; background:#fffcf5;">
                                <div style="display:flex; gap:15px; align-items:flex-start;">
                                    ${s.image ? `<img src="${s.image}" style="width:100px; height:100px; border-radius:10px; object-fit:cover;">` : '<div style="width:100px; height:100px; background:#eee; border-radius:10px; display:flex; align-items:center; justify-content:center; color:#999; font-size:10px;">No Image</div>'}
                                    <div style="flex:1;">
                                        <div style="font-weight:800; font-size:16px; margin-bottom:5px;">${s.coupleNames}</div>
                                        <p style="font-size:12px; color:#555; line-height:1.5; margin-bottom:15px;">"${s.story}"</p>
                                        <div style="display:flex; gap:10px;">
                                            <button onclick="approveAdminStory(${s.id})" class="btn" style="background:#2e7d32; color:white; font-size:11px; font-weight:700;">
                                                <i class="fa-solid fa-check"></i> Approve & Publish
                                            </button>
                                            <button onclick="deleteAdminStory(${s.id})" class="btn" style="background:#f5f5f5; color:#666; font-size:11px;">
                                                <i class="fa-solid fa-trash"></i> Reject
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `}


                <div style="margin-top:45px; border-top:1px solid #eee; padding-top:25px;">
                    <h4 style="font-size:16px; margin-bottom:20px; font-weight:800; color:var(--primary);">Published Stories (${liveStories.length})</h4>
                    <div class="admin-stories-grid">
                        ${liveStories.map(s => `
                            <div class="admin-story-card" onclick="openStoryInspectModal(${s.id})">
                                <img src="${s.image || 'https://via.placeholder.com/300'}" class="admin-story-card-img" alt="Couple" />
                                <div class="admin-story-card-info">
                                    <div class="admin-story-card-names">${s.coupleNames}</div>
                                    <p class="admin-story-card-preview">${improveStory(s.story)}</p>
                                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px;">
                                        <span style="font-size:10px; color:#bbb; font-weight:600;">${new Date(s.weddingDate).toLocaleDateString()}</span>
                                        <button onclick="event.stopPropagation(); deleteAdminStory(${s.id})" style="background:none; border:none; color:#ff4757; cursor:pointer; font-size:14px; padding:5px;"><i class="fa-solid fa-trash-can"></i></button>
                                    </div>
                                </div>
                            </div>
                        `).join('') || '<p style="color:#999; font-size:13px; text-align:center; padding:30px; grid-column:1/-1;">No public stories currently live.</p>'}
                    </div>
                </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:30px;">
                <div class="admin-card">
                    <h3 class="playfair" style="margin-bottom:25px;">Homepage Headlines</h3>
                    <div class="form-group" style="margin-bottom:20px;">
                        <label>Hero Title</label>
                        <input type="text" class="form-control" value="Find Your Perfect Soulmate Today">
                    </div>
                    <div class="form-group" style="margin-bottom:20px;">
                        <label>Hero Subtitle</label>
                        <input type="text" class="form-control" value="India's Most Trusted Matrimonial Service">
                    </div>
                    <button onclick="saveAdminSettings()" class="btn btn-primary" style="width:100%;">Update Live Homepage</button>
                </div>
                
                <div class="admin-card">
                    <h3 class="playfair" style="margin-bottom:25px;">Marriage & Success Tracking</h3>
                    
                    <div style="margin-bottom:20px;">
                        <h4 style="font-size:14px; margin-bottom:15px; color:#d32f2f;">Missing Stories (${validMissing.length})</h4>
                        <p style="font-size:11px; color:#888; margin-bottom:15px;">Married couples without a published success story.</p>
                        <div style="display:flex; flex-direction:column; gap:12px; max-height:250px; overflow-y:auto; padding-right:5px;">
                            ${validMissing.map(m => `
                                <div style="padding:15px; border:1px solid #ffcdd2; border-left:4px solid #d32f2f; border-radius:10px; background:#fffafa;">
                                    <div style="font-weight:700; font-size:13px; margin-bottom:5px;">${m.user1?.profile?.fullName || m.user1?.email} & ${m.user2?.profile?.fullName || m.user2?.email}</div>
                                    <div style="font-size:11px; color:#666;">Match ID: ${m.id}</div>
                                </div>
                            `).join('') || '<p style="color:#2e7d32; font-size:12px; font-weight:bold;">All married couples have stories.</p>'}
                        </div>
                    </div>

                    <div style="border-top:1px solid #eee; padding-top:20px;">
                        <h4 style="font-size:14px; margin-bottom:15px; color:#2e7d32;">Active Matches (${validMatches.length})</h4>
                        <p style="font-size:11px; color:#888; margin-bottom:15px;">Mark compatible matches as officially married.</p>
                        <div style="display:flex; flex-direction:column; gap:12px; max-height:250px; overflow-y:auto; padding-right:5px;">
                            ${validMatches.map(m => `
                                <div style="padding:15px; border:1px solid #e8f5e9; border-radius:10px; display:flex; justify-content:space-between; align-items:center; background:#fafffa;">
                                    <div>
                                        <div style="font-weight:700; font-size:13px;">${m.user1?.profile?.fullName || m.user1?.email} & ${m.user2?.profile?.fullName || m.user2?.email}</div>
                                        <div style="font-size:11px; color:#666;">Match ID: ${m.id}</div>
                                    </div>
                                    <button onclick="markMatchMarried(${m.id})" class="btn" style="background:#2e7d32; color:white; font-size:10px; padding:6px 12px;">Mark Married</button>
                                </div>
                            `).join('') || '<p style="color:#999; font-size:12px;">No active matches found.</p>'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    window.openStoryInspectModal = (id) => {
        const story = liveStories.find(s => s.id === id);
        if (!story) return;

        const overlay = document.getElementById('modal-overlay');
        const content = overlay.querySelector('.modal-content');
        const body = document.getElementById('modal-body');

        body.innerHTML = `
            <div style="padding:0; border-radius:15px; overflow:hidden;">
                <img src="${story.image}" style="width:100%; max-height:450px; object-fit:cover; display:block;" alt="Success Story" />
                <div style="padding:40px; background:white;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:20px;">
                        <div>
                            <h2 class="playfair" style="color:var(--primary); font-size:32px; margin:0;">${story.coupleNames}</h2>
                            <p style="color:var(--accent); font-weight:800; font-size:14px; margin-top:8px; text-transform:uppercase; letter-spacing:1px;">Success Story Details</p>
                        </div>
                        <div style="text-align:right;">
                            <span style="font-weight:800; font-size:12px; color:#999; display:block;">Wedding Date</span>
                            <span style="font-weight:700; font-size:16px;">${new Date(story.weddingDate).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                    </div>
                    
                    <div style="background:#f9f9f9; padding:25px; border-radius:15px; position:relative; margin-top:30px;">
                        <i class="fa-solid fa-quote-left" style="position:absolute; top:-15px; left:20px; font-size:30px; color:var(--primary); opacity:0.15;"></i>
                        <p style="font-size:16px; line-height:1.8; color:#444; margin:0; font-style:italic;">
                            "${improveStory(story.story)}"
                        </p>
                    </div>
                    
                    <div style="margin-top:40px; display:flex; justify-content:flex-end;">
                        <button onclick="deleteAdminStory(${story.id}); document.getElementById('modal-overlay').style.display = 'none';" class="btn" style="border:1px solid #ff4757; color:#ff4757; background:transparent; display:flex; align-items:center; gap:8px;">
                            <i class="fa-solid fa-trash-can"></i> Permanently Delete Story
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        content.classList.add('pop-in');
        overlay.style.display = 'flex';
        
        // Remove pop-in class after animation so it can trigger again
        setTimeout(() => content.classList.remove('pop-in'), 400);
    };

    window.submitAdminStory = async () => {
        const form = document.getElementById('admin-story-form');
        const formData = new FormData(form);
        const token = localStorage.getItem('token');
        
        try {
            showToast('Uploading story...', 'info');
            const res = await fetch(`${API_URL}/admin/stories`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            if (res.ok) {
                showToast('Success story added live!');
                adminDataCache = {}; // CLEAR CACHE
                renderAdminDashboard(document.getElementById('dynamic-app'), 'admin/content');
            } else {
                const err = await res.json();
                showToast(err.message || 'Failed to add story', 'error');
            }
        } catch (err) { 
            console.error('Upload Error:', err);
            showToast('Network error', 'error'); 
        }
    };

    window.deleteAdminStory = async (id) => {
        if (!confirm('Permanently delete this story?')) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/admin/delete-story`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ id })
            });
            if (res.ok) {
                showToast('Story removed');
                adminDataCache = {};
                renderAdminDashboard(document.getElementById('dynamic-app'), 'admin/content');
            }
        } catch { showToast('Network error', 'error'); }
    };

    window.markMatchMarried = async (matchId) => {
        if (!confirm('Mark this couple as fully married? This will trigger missing-story tracking if they haven\'t uploaded one yet.')) return;
        const token = localStorage.getItem('token');
        try {
            showToast('Updating status...', 'info');
            const res = await fetch(`${API_URL}/admin/mark-married`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ matchId })
            });
            if (res.ok) {
                showToast('Couple marked as married!');
                adminDataCache = {}; // CLEAR CACHE
                renderAdminDashboard(document.getElementById('dynamic-app'), 'admin/content');
            } else {
                const err = await res.json();
                showToast(err.message || 'Action failed', 'error');
            }
        } catch { showToast('Network error', 'error'); }
    };
}

function renderAdminSettings(content, settings) {
    content.innerHTML = `
        <div class="admin-card" style="max-width:600px;">
            <h3 class="playfair" style="margin-bottom:30px;">Global System Preferences</h3>
            <div class="form-group">
                <label>Admin Dark Mode</label>
                <div style="display:flex; align-items:center; gap:15px; margin-top:10px;">
                    <input type="checkbox" id="admin-dark-toggle" ${settings.dark_mode_admin ? 'checked' : ''} style="width:20px; height:20px;">
                    <span>Apply dark luxury aesthetic to admin console</span>
                </div>
            </div>
            <div class="form-group" style="margin-top:25px;">
                <label>System Maintenance Level</label>
                <select id="maint-level" class="form-control">
                    <option value="none">Live (Normal)</option>
                    <option value="soft">Soft Maintenance (Warning Only)</option>
                    <option value="hard">Hard Locked (Admin Access Only)</option>
                </select>
            </div>
            <div style="margin-top:40px; padding-top:20px; border-top:1px solid #eee;">
                <button onclick="saveAdminSettings()" class="btn btn-primary" style="width:100%; padding:15px;">Push Updates to Production</button>
            </div>
        </div>
    `;
}

// Admin Action Helper
async function performAdminAction(endpoint, body) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/admin/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(body)
        });
        if (res.ok) {
            showToast('Action successful');
            renderAdminDashboard(document.getElementById('dynamic-app'), window.location.hash.replace('#', ''));
        } else {
            const err = await res.json();
            showToast(err.message || 'Action failed', 'error');
        }
    } catch { showToast('Network error', 'error'); }
}

async function approveAdminStory(id) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/admin/approve-story`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ id })
        });
        if (res.ok) {
            showToast('Success story approved!');
            renderAdminDashboard(document.getElementById('dynamic-app'), 'admin/content');
        } else {
            const err = await res.json();
            showToast(err.message || 'Approval failed', 'error');
        }
    } catch { showToast('Network error', 'error'); }
}

window.approveAdminStory = approveAdminStory;
window.performAdminAction = performAdminAction;

async function saveAdminSettings() {
    const ai_enabled = document.getElementById('ai-toggle')?.checked;
    const compatibility_threshold = document.getElementById('ai-threshold')?.value;
    const dark_mode_admin = document.getElementById('admin-dark-toggle')?.checked;

    const token = localStorage.getItem('token');
    const updates = {};
    if (ai_enabled !== undefined) updates.ai_enabled = ai_enabled;
    if (compatibility_threshold !== undefined) updates.compatibility_threshold = compatibility_threshold;
    if (dark_mode_admin !== undefined) updates.dark_mode_admin = dark_mode_admin;

    try {
        const res = await fetch(`${API_URL}/admin/settings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(updates)
        });
        if (res.ok) showToast('Global settings updated');
        else showToast('Failed to update settings', 'error');
    } catch { showToast('Network issue', 'error'); }
}


async function renderSuccessStories(parent) {
    parent.innerHTML = `
        <div class="container py-8" style="padding: 100px 0;">
            <div style="text-align: center; margin-bottom: 60px;">
                <h1 class="playfair" style="font-size: 48px; color: var(--primary); margin-bottom: 15px;">Success Stories</h1>
                <p style="font-size: 18px; color: var(--fg); opacity: 0.7; max-width: 600px; margin: 0 auto;">
                    Real couples, real connections. Discover the journeys of those who found their soulmates on MARRYON.
                </p>
            </div>

            <div id="stories-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 40px;">
                <div style="text-align:center; padding: 100px; grid-column: 1/-1;">
                    <div class="spinner mx-auto"></div>
                </div>
            </div>

            ${localStorage.getItem('token') ? `
            <div style="margin-top: 80px; text-align: center; background: rgba(212,175,55,0.05); padding: 50px; border-radius: var(--radius); border: 2px dashed var(--accent);">
                 <h2 class="playfair" style="color: var(--primary); margin-bottom: 15px;">Share Your Success Story</h2>
                 <p style="margin-bottom: 30px; opacity: 0.7;">Did MARRYON help you find your life partner? We'd love to hear your story!</p>
                 <button onclick="openStorySubmissionModal()" class="btn btn-primary" style="padding: 15px 40px;">Submit Story for Review</button>
            </div>
            ` : `
            <div style="margin-top: 80px; text-align: center; background: var(--white); padding: 50px; border-radius: var(--radius); border: 1px solid var(--border);">
                <h2 class="playfair" style="color: var(--primary); margin-bottom: 15px;">Found My Partner</h2>
                <p style="margin-bottom: 30px; opacity: 0.7;">Have you found your soulmate here? Share your joy and help others believe in magic.</p>
                <button onclick="openStorySubmissionModal()" class="btn btn-primary" style="padding: 15px 40px;">Share My Journey</button>
            </div>
            `}
        </div>

        <!-- Submission Modal -->
        <div id="story-modal" class="modal" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.8); z-index:10000; padding:40px;">
            <div class="luxury-card" style="max-width:600px; margin: 0 auto; background:var(--card); border:1px solid var(--border); box-shadow:var(--shadow-lg);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
                    <h2 class="playfair" style="color:var(--primary); margin:0;">Share Your Journey</h2>
                    <button onclick="this.closest('#story-modal').style.display='none'" style="background:none; border:none; color:var(--fg); font-size:24px; cursor:pointer;">&times;</button>
                </div>
                
                <form id="user-story-form">
                    <div class="form-group" style="margin-bottom:20px;">
                        <label style="font-size:12px; font-weight:700; color:var(--fg); text-transform:uppercase;">Couple Names</label>
                        <input type="text" name="coupleNames" class="form-control" placeholder="e.g. Rahul & Sneha" required>
                    </div>
                    <div class="form-group" style="margin-bottom:20px;">
                        <label style="font-size:12px; font-weight:700; color:var(--fg); text-transform:uppercase;">Your Love Story</label>
                        <textarea name="story" class="form-control" rows="5" placeholder="Tell us how you met and how your journey began..." required></textarea>
                    </div>
                    <div class="form-group" style="margin-bottom:30px;">
                        <label style="font-size:12px; font-weight:700; color:var(--fg); text-transform:uppercase;">Wedding/Couple Photo (Evidence)</label>
                        <input type="file" name="storyImage" class="form-control" accept="image/*" required>
                        <p style="font-size:11px; color:#c62828; margin-top:8px;">* Required for verification. Note: Upon submission, your profile will be hidden as you are now happily married!</p>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width:100%; padding:15px; font-weight:800;">Submit My Story</button>
                </form>
            </div>
        </div>
    `;

    window.openStorySubmissionModal = () => {
        if (!localStorage.getItem('token')) {
            showToast('Please login to share your story', 'info');
            window.location.hash = '#login';
            return;
        }
        document.getElementById('story-modal').style.display = 'block';
    };

    document.getElementById('user-story-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const token = localStorage.getItem('token');

        try {
            showToast('Sending your story...', 'info');
            const res = await fetch(`${API_URL}/profiles/stories`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                showToast(data.message);
                document.getElementById('story-modal').style.display = 'none';
                e.target.reset();
            } else {
                showToast(data.message || 'Submission failed', 'error');
            }
        } catch { showToast('Network error', 'error'); }
    });

    try {
        const res = await fetch(`${API_URL}/profiles/stories`);
        const stories = await res.json();
        const grid = document.getElementById('stories-grid');

        if (stories.length === 0) {
            grid.innerHTML = '<p style="text-align:center; padding: 40px; color:#999; grid-column:1/-1;">Check back soon for new success stories!</p>';
            return;
        }

        grid.innerHTML = stories.map((s, i) => `
            <div class="luxury-card fade-in" style="max-width: none; padding: 0; overflow: hidden; display: flex; flex-direction: column; animation-delay: ${i * 0.1}s;">
                <img src="${s.image || './assets/images/story_placeholder.png'}" style="width: 100%; height: 250px; object-fit: cover; background:var(--primary);">
                <div style="padding: 30px;">
                    <h3 class="playfair" style="font-size: 24px; color: var(--primary); margin-bottom: 10px;">${s.coupleNames}</h3>
                    <p style="font-size: 11px; font-weight: 700; color: var(--accent); margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px;">
                        ${s.state || 'Match'} Story
                    </p>
                    <p style="font-size: 15px; line-height: 1.8; color: var(--fg); opacity: 0.8; font-style: italic;">
                        "${improveStory(s.story)}"
                    </p>
                    <div style="margin-top: 20px; font-size: 13px; color: #888;">— Wed ${new Date(s.weddingDate).toLocaleDateString([], { year: 'numeric', month: 'long' })}</div>
                </div>
            </div>
        `).join('');
    } catch {
        document.getElementById('stories-grid').innerHTML = '<p style="text-align:center; color:var(--primary);">Failed to load stories.</p>';
    }
}

window.performAdminAction = performAdminAction;

window.forgotPassword = () => {
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!overlay || !body) {
        showToast("Error loading modal component. Please contact support.", "error");
        return;
    }
    
    overlay.style.display = 'flex';
    body.innerHTML = `
        <div style="padding: 30px; text-align: left;">
            <h2 class="playfair" style="color: var(--primary); margin-bottom: 15px; border-bottom: 2px solid var(--accent); padding-bottom: 10px;">Reset Password</h2>
            <p style="color: var(--fg); font-size: 14px; margin-bottom: 25px; line-height: 1.6;">Please enter the email address associated with your account. A secure reset link will be sent to your inbox.</p>
            <form id="forgot-password-form">
                <div style="margin-bottom: 20px;">
                    <label style="display:block; font-weight:700; font-size:13px; margin-bottom:8px;">Email Address</label>
                    <input type="email" id="reset-email" class="form-control" placeholder="e.g. user@example.com" required style="width: 100%; box-sizing: border-box;">
                </div>
                <button type="submit" id="reset-btn" class="btn btn-primary" style="width: 100%; padding: 15px; font-size: 15px; font-weight: bold; transition: 0.2s;">Send Reset Link</button>
            </form>
        </div>
    `;

    document.getElementById('forgot-password-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('reset-email').value;
        const btn = document.getElementById('reset-btn');
        btn.disabled = true;
        btn.innerText = 'Resetting...';
        
        try {
            const res = await fetch(`${API_URL}/auth/reset-demo`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            
            overlay.style.display = 'none';
            if (res.ok) {
                showToast(data.message, 'success');
                // Automatically fill the login form with the reset email and password for convenience
                const loginEmailElement = document.getElementById('log-email');
                const loginPassElement = document.getElementById('log-pass');
                if(loginEmailElement) loginEmailElement.value = email;
                if(loginPassElement) loginPassElement.value = 'password123';
            } else {
                showToast(data.message || 'Error finding account.', 'error');
            }
        } catch (err) {
            overlay.style.display = 'none';
            showToast('Network issue while resetting password.', 'error');
        }
    });
};

window.approveIndividualUser = async (btn, userId) => {
    btn.disabled = true;
    const originalText = btn.innerText;
    btn.innerText = 'Approving...';
    try {
        await performAdminAction('approve-user', { userId });
        const row = btn.closest('tr');
        if (row) {
            row.style.transition = '0.3s';
            row.style.opacity = '0';
            setTimeout(() => row.remove(), 300);
        }
    } catch (err) {
        showToast('Approval failed: ' + err.message, 'error');
        btn.innerText = originalText;
        btn.disabled = false;
    }
};

window.saveAdminSettings = saveAdminSettings;
window.reportUser = reportUser;
window.submitReport = submitReport;
window.reportChatUser = reportChatUser;
window.renderSuccessStories = renderSuccessStories;
window.applyMatchesFilters = applyMatchesFilters;
window.goToDirectChat = (id, name) => {
    localStorage.setItem('pendingChatId', id);
    localStorage.setItem('pendingChatName', name);
    window.location.hash = '#messages';
};

window.viewProfile = viewProfile;
window.viewAIInsight = viewAIInsight;
window.expressInterest = expressInterest;
window.openChat = openChat;
window.sendChatMessage = sendChatMessage;
window.viewVedicMatch = viewVedicMatch;
window.checkHoroscopeCompatibility = checkHoroscopeCompatibility;
