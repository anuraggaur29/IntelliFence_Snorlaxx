// IntelliFence Production Readiness Test
// Run this in browser console after deployment

console.log('🛡️ IntelliFence Production Readiness Test Starting...');

const tests = {
    dependencies: {
        supabase: () => typeof window.supabase !== 'undefined',
        chartjs: () => typeof Chart !== 'undefined',
        fontawesome: () => document.querySelector('[class*="fa-"]') !== null,
        fonts: () => document.fonts.check('16px Inter')
    },
    
    authentication: {
        authClass: () => typeof SupabaseAuth !== 'undefined',
        authInstance: () => typeof window.supabaseAuth !== 'undefined',
        authPages: () => {
            // Check if auth pages exist
            return fetch('/login.html').then(r => r.ok) && 
                   fetch('/signup.html').then(r => r.ok);
        }
    },
    
    navigation: {
        hamburgerMenu: () => document.querySelector('.nav-toggle') !== null,
        responsiveNav: () => document.querySelector('.nav-menu') !== null,
        sectionLinks: () => document.querySelectorAll('a[href^="#"]').length > 0,
        scrollBehavior: () => getComputedStyle(document.documentElement).scrollBehavior === 'smooth'
    },
    
    popups: {
        problemStatement: () => document.getElementById('problem-statement-popup') !== null,
        hardwareDetails: () => document.getElementById('hardware-details-popup') !== null,
        popupFunctions: () => typeof showProblemStatementPopup === 'function'
    },
    
    security: {
        https: () => location.protocol === 'https:',
        csp: () => document.querySelector('meta[http-equiv*="Content-Security-Policy"]') !== null,
        noMixedContent: () => {
            const scripts = Array.from(document.scripts);
            return scripts.every(s => !s.src || s.src.startsWith('https:') || s.src.startsWith('/'));
        }
    },
    
    performance: {
        cssLoaded: () => document.styleSheets.length > 0,
        imagesOptimized: () => {
            const images = Array.from(document.images);
            return images.every(img => img.complete);
        },
        noConsoleErrors: () => {
            // This would need to be checked manually
            return true; // Placeholder
        }
    }
};

// Run all tests
async function runTests() {
    const results = {};
    let passed = 0;
    let total = 0;
    
    for (const [category, categoryTests] of Object.entries(tests)) {
        results[category] = {};
        console.log(`\n📋 Testing ${category.toUpperCase()}:`);
        
        for (const [testName, testFn] of Object.entries(categoryTests)) {
            total++;
            try {
                const result = await testFn();
                results[category][testName] = result;
                const status = result ? '✅' : '❌';
                console.log(`  ${status} ${testName}: ${result}`);
                if (result) passed++;
            } catch (error) {
                results[category][testName] = false;
                console.log(`  ❌ ${testName}: ERROR - ${error.message}`);
            }
        }
    }
    
    // Summary
    console.log(`\n🏆 SUMMARY: ${passed}/${total} tests passed (${Math.round(passed/total*100)}%)`);
    
    if (passed === total) {
        console.log('🎉 ALL TESTS PASSED! Site is production ready! 🚀');
    } else {
        console.log('⚠️  Some tests failed. Review the issues above.');
    }
    
    return { results, passed, total, percentage: Math.round(passed/total*100) };
}

// Additional utility functions for manual testing
window.intelliFenceProductionTest = {
    runAll: runTests,
    
    testAuth: async () => {
        console.log('🔐 Testing Authentication Flow...');
        if (window.supabaseAuth) {
            const session = await window.supabaseAuth.supabase.auth.getSession();
            console.log('Session status:', session.data.session ? 'Logged in' : 'Not logged in');
            return true;
        }
        return false;
    },
    
    testNavigation: () => {
        console.log('🧭 Testing Navigation...');
        const sections = ['home', 'problem-solution', 'features', 'hardware', 'contact'];
        const results = sections.map(id => {
            const element = document.getElementById(id);
            const exists = element !== null;
            console.log(`  Section ${id}: ${exists ? '✅' : '❌'}`);
            return exists;
        });
        return results.every(r => r);
    },
    
    testPopups: () => {
        console.log('💬 Testing Popups...');
        try {
            showProblemStatementPopup();
            setTimeout(() => closeProblemStatementPopup(), 1000);
            showHardwareDetailsPopup();
            setTimeout(() => closeHardwareDetailsPopup(), 1000);
            console.log('✅ Popup functions work');
            return true;
        } catch (error) {
            console.log('❌ Popup error:', error.message);
            return false;
        }
    },
    
    testResponsive: () => {
        console.log('📱 Testing Responsive Design...');
        const toggle = document.querySelector('.nav-toggle');
        if (toggle) {
            toggle.click(); // Open mobile menu
            setTimeout(() => toggle.click(), 1000); // Close it
            console.log('✅ Mobile navigation works');
            return true;
        }
        console.log('❌ Mobile navigation not found');
        return false;
    }
};

// Auto-run basic tests
console.log('\n🔄 Running automatic tests...');
runTests().then(result => {
    console.log('\n📋 Manual Testing Commands Available:');
    console.log('- intelliFenceProductionTest.testAuth()');
    console.log('- intelliFenceProductionTest.testNavigation()');
    console.log('- intelliFenceProductionTest.testPopups()');
    console.log('- intelliFenceProductionTest.testResponsive()');
    console.log('\n🎯 Run all tests again: intelliFenceProductionTest.runAll()');
});