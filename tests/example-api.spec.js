const { test, expect } = require("@playwright/test");
const { userSchema } = require("../schema/user-schema");
const Ajv = require("ajv");
const ajv = new Ajv();

// ตัวอย่าง data สำหรับ validate
const singleUser = {
    "data": {
        "id": 2,
        "email": "janet.weaver@reqres.in",
        "first_name": "Janet",
        "last_name": "Weaver",
        "avatar": "https://reqres.in/img/faces/2-image.jpg"
    },
    "support": {
        "url": "https://contentcaddy.io?utm_source=reqres&utm_medium=json&utm_campaign=referral",
        "text": "Tired of writing endless social media content? Let Content Caddy generate it for you."
    }
};

// ใช้ baseURL เพื่อให้ request สั้นขึ้น
test.describe.configure({ mode: 'parallel' });

test.describe('Basic test 1', () => {
    test('basic test', async ({ request }) => {
        const response = await request.get('https://reqres.in/api/users/2', {
            headers: { 'x-api-key': 'reqres-free-v1' } // เพิ่ม header
        });

        console.log('Status:', response.status());
        expect(response.ok()).toBeTruthy();

        const body = await response.json();
        expect(body.data.id).toBe(2);
    });
});

test.describe('GET', () => {
    test('GET - Found single user', async ({ request }) => {
        const response = await request.get('https://reqres.in/api/users/2', {
            headers: { 'x-api-key': 'reqres-free-v1' }
        });

        console.log('Status:', response.status());
        expect(response.status()).toBe(200);

        const header = response.headers();
        console.log(header['content-type'], header.server);
        expect(header['content-type']).toContain('application/json');
        expect(header['content-type']).toContain('charset=utf-8');
        expect(header.server).toBe('cloudflare');

        const body = await response.json();
        console.log(body);

        const validate = ajv.compile(userSchema);
        const valid = validate(body);
        if (!valid) console.log(validate.errors);
        expect(valid).toBe(true);
    });

    test('GET - Not found single user', async ({ request }) => {
        const response = await request.get('https://reqres.in/api/users/23', {
            headers: { 'x-api-key': 'reqres-free-v1' }
        });

        console.log('Status:', response.status());
        expect(response.status()).toBe(404);
    });

    test('GET - Not found single user1', async ({ request }) => {
        const response = await request.get('https://reqres.in/api/users/23', {
            headers: { 
                'x-api-key': 'reqres-free-v1',
                'Accept': 'application/json'
            }
        });

        console.log('Status:', response.status());
        expect(response.status()).toBe(404);
    });
});

test.describe('POST', () => {
    test('POST - update user', async ({ request }) => {
        const userData = { name: "morpheus", job: "leader" };
        const response = await request.post('https://reqres.in/api/users', {
            headers: { 
                'x-api-key': 'reqres-free-v1',
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            data: userData
        });

        const responseBody = await response.json();
        console.log('Response:', { status: response.status(), body: responseBody });

        expect(response.status()).toBe(201);
        expect(responseBody).toHaveProperty('name', userData.name);
        expect(responseBody).toHaveProperty('job', userData.job);
        expect(responseBody).toHaveProperty('id');
        expect(responseBody).toHaveProperty('createdAt');
    });
});

test.describe('PUT', () => {
    test('PUT - Update user', async ({ request }) => {
        const userData = { name: "morpheus", job: "zion resident" };
        const response = await request.put('https://reqres.in/api/users/2', {
            headers: { 
                'x-api-key': 'reqres-free-v1',
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            data: userData
        });

        const responseBody = await response.json();
        console.log('Update Response:', { status: response.status(), body: responseBody });

        expect(response.status()).toBe(200);
        expect(responseBody).toHaveProperty('name', userData.name);
        expect(responseBody).toHaveProperty('job', userData.job);
        expect(responseBody).toHaveProperty('updatedAt');
    });
});

test.describe('PATCH', () => {
    test('PATCH - Partially update user', async ({ request }) => {
        const updateData = { job: "zion resident" };
        const response = await request.patch('https://reqres.in/api/users/2', {
            headers: { 
                'x-api-key': 'reqres-free-v1',
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            data: updateData
        });

        const responseBody = await response.json();
        console.log('Partial Update Response:', { status: response.status(), body: responseBody });

        expect(response.status()).toBe(200);
        expect(responseBody).toHaveProperty('job', updateData.job);
        expect(responseBody).toHaveProperty('updatedAt');
    });
});

test.describe('DELETE', () => {
    test('DELETE - Remove user', async ({ request }) => {
        const response = await request.delete('https://reqres.in/api/users/2', {
            headers: { 'x-api-key': 'reqres-free-v1', 'Accept': 'application/json' }
        });

        console.log('Delete User Response Status:', response.status());
        expect(response.status()).toBe(204);

        try {
            const responseBody = await response.json();
            console.warn('Unexpected response body:', responseBody);
            expect(responseBody).toBeUndefined();
        } catch (error) {
            expect(error.message).toContain('Unexpected end of JSON input');
        }
    });
});
