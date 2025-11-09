// Test Authentication Script
// Run this in browser console or save as test-auth.html

const API_URL = 'http://localhost:5000/api';

async function testAuth() {
  console.log('🧪 Testing Authentication...\n');

  // Test 1: Login with demo account
  console.log('1️⃣ Testing Login...');
  try {
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'demo@example.com',
        password: 'demo123'
      })
    });

    const loginData = await loginResponse.json();
    
    if (loginResponse.ok) {
      console.log('✅ Login successful!');
      console.log('Token:', loginData.token.substring(0, 20) + '...');
      console.log('User:', loginData.user.email);
      
      // Test 2: Get Profile with token
      console.log('\n2️⃣ Testing Get Profile...');
      const profileResponse = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      const profileData = await profileResponse.json();
      
      if (profileResponse.ok) {
        console.log('✅ Profile fetch successful!');
        console.log('Profile:', profileData);
      } else {
        console.error('❌ Profile fetch failed:', profileData);
      }

      // Test 3: Get Cart
      console.log('\n3️⃣ Testing Get Cart...');
      const cartResponse = await fetch(`${API_URL}/cart`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      const cartData = await cartResponse.json();
      
      if (cartResponse.ok) {
        console.log('✅ Cart fetch successful!');
        console.log('Cart items:', cartData.length);
      } else {
        console.error('❌ Cart fetch failed:', cartData);
      }

      // Test 4: Test Admin Login
      console.log('\n4️⃣ Testing Admin Login...');
      const adminLoginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'admin@ecommerce.com',
          password: 'admin123'
        })
      });

      const adminData = await adminLoginResponse.json();
      
      if (adminLoginResponse.ok) {
        console.log('✅ Admin login successful!');
        console.log('Admin:', adminData.user.email);
        console.log('Role:', adminData.user.role);
      } else {
        console.error('❌ Admin login failed:', adminData);
      }

    } else {
      console.error('❌ Login failed:', loginData);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run tests
testAuth();
