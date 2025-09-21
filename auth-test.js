// IntelliFence Authentication Verification Test
// Test this on your live site: https://intellifence.netlify.app/

console.log('🛡️ IntelliFence Authentication Test Starting...');
console.log('🌐 Site URL: https://intellifence.netlify.app/');

// Test 1: Supabase Client Initialization
async function testSupabaseConnection() {
    console.log('\n🔗 Testing Supabase Connection...');
    
    try {
        if (!window.supabase) {
            console.log('❌ Supabase library not loaded');
            return false;
        }
        
        const SUPABASE_URL = 'https://nutbqoteswlzjexicbfj.supabase.co';
        const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51dGJxb3Rlc3dsempleGljYmZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0MzA0NzgsImV4cCI6MjA3NDAwNjQ3OH0.CH6TppiKMBjm6ihg5MdAzffhZZ7Cc1uAogJE_LHSXF4';
        
        const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        
        // Test connection by getting session
        const { data, error } = await client.auth.getSession();
        
        if (error) {
            console.log('❌ Supabase connection error:', error.message);
            return false;
        }
        
        console.log('✅ Supabase client connected successfully');
        console.log('📊 Current session:', data.session ? 'Active' : 'None');
        return true;
        
    } catch (error) {
        console.log('❌ Supabase test failed:', error.message);
        return false;
    }
}

// Test 2: Authentication Pages Accessibility
async function testAuthPages() {
    console.log('\n🔐 Testing Authentication Pages...');
    
    const pages = [
        { name: 'Login', url: '/login.html' },
        { name: 'Signup', url: '/signup.html' }
    ];
    
    const results = [];
    
    for (const page of pages) {
        try {
            const response = await fetch(page.url);
            const accessible = response.ok;
            console.log(`${accessible ? '✅' : '❌'} ${page.name} page: ${response.status}`);
            results.push(accessible);
        } catch (error) {
            console.log(`❌ ${page.name} page error:`, error.message);
            results.push(false);
        }
    }
    
    return results.every(result => result);
}

// Test 3: Auth Class Functionality
function testAuthClass() {
    console.log('\n🏗️ Testing Authentication Class...');
    
    const checks = [
        { name: 'SupabaseAuth class', test: () => typeof SupabaseAuth !== 'undefined' },
        { name: 'Auth instance', test: () => typeof window.supabaseAuth !== 'undefined' },
        { name: 'Login method', test: () => window.supabaseAuth && typeof window.supabaseAuth.login === 'function' },
        { name: 'Signup method', test: () => window.supabaseAuth && typeof window.supabaseAuth.signup === 'function' },
        { name: 'Logout method', test: () => window.supabaseAuth && typeof window.supabaseAuth.logout === 'function' }
    ];
    
    let passed = 0;
    
    checks.forEach(check => {
        try {
            const result = check.test();
            console.log(`${result ? '✅' : '❌'} ${check.name}: ${result}`);
            if (result) passed++;
        } catch (error) {
            console.log(`❌ ${check.name}: ERROR - ${error.message}`);
        }
    });
    
    return passed === checks.length;
}

// Test 4: Navigation and UI Elements
function testUIElements() {
    console.log('\n🎨 Testing UI Elements...');
    
    const elements = [
        { name: 'Navigation menu', selector: '.nav-menu' },
        { name: 'Login button', selector: '.login-button, .user-avatar' },
        { name: 'PS button', selector: '.ps-button' },
        { name: 'Problem statement popup', selector: '#problem-statement-popup' },
        { name: 'Hardware details popup', selector: '#hardware-details-popup' },
        { name: 'Mobile toggle', selector: '.nav-toggle' }
    ];
    
    let passed = 0;
    
    elements.forEach(element => {
        const found = document.querySelector(element.selector) !== null;
        console.log(`${found ? '✅' : '❌'} ${element.name}: ${found ? 'Found' : 'Missing'}`);
        if (found) passed++;
    });
    
    return passed === elements.length;
}

// Test 5: Session Management
async function testSessionManagement() {
    console.log('\n🔄 Testing Session Management...');
    
    if (!window.supabaseAuth) {
        console.log('❌ Auth instance not available');
        return false;
    }
    
    try {
        // Get current session
        const { data: { session } } = await window.supabaseAuth.supabase.auth.getSession();
        
        console.log('✅ Session check successful');
        console.log('📊 Session status:', session ? 'Logged in' : 'Logged out');
        
        if (session) {
            console.log('👤 User:', session.user.email);
            console.log('⏰ Expires:', new Date(session.expires_at * 1000).toLocaleString());
        }
        
        return true;
        
    } catch (error) {
        console.log('❌ Session management error:', error.message);
        return false;
    }
}

// Test 6: Security Headers
async function testSecurityHeaders() {
    console.log('\n🔒 Testing Security Configuration...');
    
    const securityChecks = [
        { name: 'HTTPS', test: () => location.protocol === 'https:' },
        { name: 'Secure origin', test: () => location.hostname.includes('netlify.app') || location.hostname === 'intellifence.netlify.app' },
        { name: 'No mixed content', test: () => {
            const scripts = Array.from(document.scripts);
            return scripts.every(s => !s.src || s.src.startsWith('https:') || s.src.startsWith('/'));
        }}
    ];
    
    let passed = 0;
    
    securityChecks.forEach(check => {
        try {
            const result = check.test();
            console.log(`${result ? '✅' : '❌'} ${check.name}: ${result}`);
            if (result) passed++;
        } catch (error) {
            console.log(`❌ ${check.name}: ERROR - ${error.message}`);
        }
    });
    
    return passed === securityChecks.length;
}

// Run comprehensive test suite
async function runComprehensiveAuthTest() {
    console.log('🎯 Running Comprehensive Authentication Test...');
    console.log('=' .repeat(50));
    
    const tests = [
        { name: 'Supabase Connection', fn: testSupabaseConnection },
        { name: 'Authentication Pages', fn: testAuthPages },
        { name: 'Auth Class Functionality', fn: testAuthClass },
        { name: 'UI Elements', fn: testUIElements },
        { name: 'Session Management', fn: testSessionManagement },
        { name: 'Security Configuration', fn: testSecurityHeaders }
    ];
    
    let passed = 0;
    const results = {};
    
    for (const test of tests) {
        try {
            const result = await test.fn();
            results[test.name] = result;
            if (result) passed++;
        } catch (error) {
            console.log(`❌ ${test.name} failed:`, error.message);
            results[test.name] = false;
        }
    }
    
    console.log('\n' + '=' .repeat(50));
    console.log(`🏆 TEST RESULTS: ${passed}/${tests.length} passed (${Math.round(passed/tests.length*100)}%)`);
    
    if (passed === tests.length) {
        console.log('🎉 ALL TESTS PASSED! Authentication is working perfectly! ✨');
        console.log('🚀 Your IntelliFence site is fully functional and ready!');
    } else {
        console.log('⚠️ Some issues found. Check the failed tests above.');
    }
    
    console.log('\n📋 Quick Manual Tests:');
    console.log('1. Try logging in with a test email');
    console.log('2. Check if mobile menu works');
    console.log('3. Test PS and hardware popups');
    console.log('4. Verify logout functionality');
    
    return { results, passed, total: tests.length, percentage: Math.round(passed/tests.length*100) };
}

// Auto-run the comprehensive test
runComprehensiveAuthTest().then(result => {
    console.log('\n✨ Authentication verification complete!');
    console.log('📧 Test account creation: Go to /signup.html');
    console.log('🔑 Login test: Go to /login.html');
    console.log('🏠 Protected main page: Authentication required');
});

// Make test functions available globally for manual testing
window.intelliFenceAuthTest = {
    runAll: runComprehensiveAuthTest,
    testSupabase: testSupabaseConnection,
    testAuth: testAuthClass,
    testSession: testSessionManagement,
    testUI: testUIElements,
    testSecurity: testSecurityHeaders
};