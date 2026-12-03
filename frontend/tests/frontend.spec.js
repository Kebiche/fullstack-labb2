import { test, expect } from '@playwright/test';

// Dessa tester kör den riktiga frontenden med simulerade backend-svar.
async function setup(page, role = 'DOCTOR') {
  const state = {
    user: { id: role === 'PATIENT' ? 11 : 22, username: 'testkonto', role },
    patients: [{ id: 1, name: 'Testpatient', ssNumber: '00000000-0000', userId: 11 }],
    practitioners: [{ id: 5, name: 'Testläkare', title: 'Läkare', userId: 22 }],
    locations: [{ id: 3, locationName: 'Testrum', address: 'Testgatan' }],
    encounters: [{ id: 20, date: '2026-12-03', description: 'Kontrollbesök', practitioner: { id: 5, name: 'Testläkare' }, location: { locationName: 'Testrum' } }],
    conditions: [], observations: [], messages: [], images: {}, uploads: 0,
    registrations: 0, failProfile: false, failMessage: false, unhandled: [],
  };
  page.on('pageerror', (error) => state.unhandled.push(error.message));
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const post = request.method() === 'POST';
    const data = post && !path.startsWith('/api/images') ? request.postDataJSON() : null;
    const json = (body, status = 200) => route.fulfill({ status, json: body });
    if (path === '/api/auth/login') return json(state.user);
    if (path === '/api/auth/register') {
      state.registrations++;
      return json({ id: 41, username: data.username, role: data.role }, 201);
    }
    if (path === '/api/patients') {
      if (!post) return json(state.patients);
      if (state.failProfile) return json({}, 500);
      const patient = { ...data, id: 2 };
      state.patients.push(patient);
      return json(patient);
    }
    if (path === '/api/practitioners') {
      if (!post) return json(state.practitioners);
      const practitioner = { ...data, id: 6 };
      state.practitioners.push(practitioner);
      return json(practitioner);
    }
    if (path === '/api/locations') {
      if (!post) return json(state.locations);
      const location = { ...data, id: 4 };
      state.locations.push(location);
      return json(location);
    }
    if (path === '/api/patients/1') return json(state.patients[0]);
    const clinical = path.match(/^\/api\/(?:search\/)?patients\/1\/(encounters|conditions|observations)$/);
    if (clinical) {
      const list = state[clinical[1]];
      if (!post) return json(list);
      const item = { ...data, id: list.length + 30, date: '2026-12-03', practitioner: state.practitioners[0], location: state.locations.find((location) => location.id === data.locationId) };
      list.push(item);
      return json(item);
    }
    if (path.startsWith('/api/messages/user/')) return json(state.messages);
    if (path === '/api/messages') {
      if (state.failMessage) return json({}, 500);
      const message = { ...data, id: state.messages.length + 50, date: '2026-12-03' };
      state.messages.push(message);
      return json(message);
    }
    if (path === '/api/search/patients') {
      const name = url.searchParams.get('name')?.toLowerCase() || '';
      return json(state.patients.filter((patient) => patient.name.toLowerCase().includes(name)));
    }
    if (path === '/api/search/practitioners') return json(state.practitioners);
    if (path.startsWith('/api/images')) {
      expect(request.headers().authorization).toBe(`Basic ${Buffer.from('testkonto:testpassword').toString('base64')}`);
      if (post) {
        state.uploads++;
        const filename = `saved-${state.uploads}.png`;
        const body = request.postDataBuffer();
        const start = body.indexOf(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
        const end = body.lastIndexOf(Buffer.from('\r\n--'));
        expect(start).toBeGreaterThan(-1);
        state.images[filename] = body.subarray(start, end);
        return json({ filename, url: `/api/images/${filename}`, uploadedBy: 'testkonto' }, 201);
      }
      const image = state.images[decodeURIComponent(path.split('/').pop())];
      return image ? route.fulfill({ contentType: 'application/octet-stream', body: image }) : json({}, 404);
    }
    state.unhandled.push(`${request.method()} ${path}`);
    return json({}, 501);
  });
  return state;
}

async function login(page) {
  await page.goto('/');
  await page.getByLabel('Användarnamn', { exact: true }).fill('testkonto');
  await page.getByLabel('Lösenord', { exact: true }).fill('testpassword');
  await page.getByRole('button', { name: 'Logga in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Logga ut' })).toBeVisible();
}

async function openJournal(page) {
  await page.getByRole('button', { name: 'Testpatient – 00000000-0000' }).click();
  await expect(page.getByRole('heading', { name: 'Testpatient', exact: true })).toBeVisible();
}

test('Patientregistrering kan slutföras efter ett misslyckat profilsparande', async ({ page }) => {
  const state = await setup(page, 'PATIENT');
  state.failProfile = true;
  await page.goto('/');
  await page.getByRole('button', { name: 'Skapa konto', exact: true }).click();
  await page.getByLabel('Användarnamn', { exact: true }).fill('ny-patient');
  await page.getByLabel('Lösenord').fill('testpassword');
  await page.getByLabel('Namn', { exact: true }).fill('Ny Testpatient');
  await page.getByLabel('Personnummer').fill('test-002');
  await page.getByRole('button', { name: 'Skapa konto', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Kontot är skapat');
  state.failProfile = false;
  await page.getByRole('button', { name: 'Spara profil' }).click();
  await expect(page.getByRole('heading', { name: 'Logga in' })).toBeVisible();
  expect(state.registrations).toBe(1);
  expect(state.patients[1].userId).toBe(41);
  expect(state.unhandled).toEqual([]);
});

test('Personal registreras med en kopplad personalprofil', async ({ page }) => {
  const state = await setup(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Skapa konto', exact: true }).click();
  await page.getByLabel('Användarnamn', { exact: true }).fill('ny-lakare');
  await page.getByLabel('Lösenord').fill('testpassword');
  await page.getByLabel('Roll').selectOption('DOCTOR');
  await page.getByLabel('Namn', { exact: true }).fill('Ny Testläkare');
  await page.getByLabel('Yrkestitel').fill('Läkare');
  await page.getByRole('button', { name: 'Skapa konto', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Logga in' })).toBeVisible();
  expect(state.practitioners[1]).toMatchObject({ name: 'Ny Testläkare', userId: 41 });
  expect(state.unhandled).toEqual([]);
});

test('Personal skapar plats, besök, anteckning och diagnos från tomma listor', async ({ page }) => {
  const state = await setup(page);
  state.locations = [];
  state.encounters = [];
  await login(page);
  await openJournal(page);
  await expect(page.getByRole('button', { name: 'Spara anteckning' })).toBeDisabled();
  await page.getByText('Lägg till en besöksplats', { exact: true }).click();
  await page.getByLabel('Platsens namn').fill('Nytt testrum');
  await page.getByLabel('Adress', { exact: true }).fill('Testgatan 2');
  await page.getByRole('button', { name: 'Spara plats' }).click();
  await page.getByRole('combobox', { name: 'Plats', exact: true }).selectOption('4');
  await page.getByLabel('Besöksbeskrivning').fill('Testbesök');
  await page.getByRole('button', { name: 'Spara besök' }).click();
  await page.getByRole('combobox', { name: 'Besök', exact: true }).selectOption('30');
  await page.getByLabel('Anteckning', { exact: true }).fill('Testanteckning');
  await page.getByRole('button', { name: 'Spara anteckning' }).click();
  await expect(page.getByText('2026-12-03 – Testanteckning', { exact: true })).toBeVisible();
  await page.getByLabel('Diagnos', { exact: true }).fill('Testdiagnos');
  await page.getByRole('button', { name: 'Spara diagnos' }).click();
  await expect(page.getByText('Testdiagnos', { exact: true })).toBeVisible();
  expect(state.observations[0]).toMatchObject({ practitionerId: 5, encounterId: 30 });
  expect(state.conditions[0].practitionerId).toBe(5);
  expect(state.unhandled).toEqual([]);
});

test('Patient ser egen journal utan personalformulär och kan logga ut', async ({ page }) => {
  const state = await setup(page, 'PATIENT');
  await login(page);
  await expect(page.getByRole('heading', { name: 'Testpatient' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spara diagnos' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sök', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Logga ut' }).click();
  await expect(page.getByRole('heading', { name: 'Logga in' })).toBeVisible();
  expect(state.unhandled).toEqual([]);
});

test('Meddelanden kan besvaras och text behålls vid fel', async ({ page }) => {
  const state = await setup(page);
  state.messages = [{ id: 9, senderId: 11, receiverId: 22, date: '2026-12-03', content: 'En testfråga' }];
  await login(page);
  await page.getByRole('button', { name: 'Meddelanden', exact: true }).click();
  await page.getByRole('button', { name: 'Svara', exact: true }).click();
  await expect(page.getByLabel('Mottagare')).toHaveValue('11');
  await page.getByRole('textbox', { name: 'Meddelande', exact: true }).fill('Ett testsvar');
  state.failMessage = true;
  await page.getByRole('button', { name: 'Skicka meddelande' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Meddelande', exact: true })).toHaveValue('Ett testsvar');
  state.failMessage = false;
  await page.getByRole('button', { name: 'Skicka meddelande' }).click();
  await expect(page.getByText('Ett testsvar', { exact: true })).toBeVisible();
  expect(state.messages[1]).toMatchObject({ senderId: 22, receiverId: 11 });
  expect(state.unhandled).toEqual([]);
});

test('Sökning kombinerar namn, personnummer, diagnos, personal och datum', async ({ page }) => {
  const state = await setup(page);
  state.conditions = [{ id: 1, description: 'Testdiagnos' }];
  await login(page);
  await page.getByRole('button', { name: 'Sök', exact: true }).click();
  await page.getByLabel('Namn', { exact: true }).fill('Test');
  await page.getByLabel('Personnummer').fill('0000');
  await page.getByLabel('Diagnos', { exact: true }).fill('testdiagnos');
  await page.getByRole('button', { name: 'Sök patienter', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Testpatient – 00000000-0000' })).toBeVisible();
  await page.getByLabel('Personalens namn').fill('Testläkare');
  await page.getByLabel('Besöksdatum (valfritt)').fill('2026-12-03');
  await page.getByRole('button', { name: 'Sök personal', exact: true }).click();
  await page.getByRole('button', { name: 'Visa patienter för Testläkare – Läkare' }).click();
  await expect(page.getByText('2026-12-03 – Kontrollbesök', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Testpatient', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Testpatient', exact: true })).toBeVisible();
  expect(state.unhandled).toEqual([]);
});

test('Läkare laddar upp, ritar, skriver text, sparar och öppnar bildkopian', async ({ page }) => {
  const state = await setup(page);
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 200; canvas.height = 120;
    const context = canvas.getContext('2d');
    context.fillStyle = 'white'; context.fillRect(0, 0, 200, 120);
    return canvas.toDataURL();
  });
  const original = Buffer.from(dataUrl.split(',')[1], 'base64');
  await login(page);
  await page.getByRole('button', { name: 'Bilder', exact: true }).click();
  await page.getByLabel('Bildfil', { exact: false }).setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: original });
  await page.getByRole('button', { name: 'Ladda upp bild', exact: true }).click();
  const canvas = page.locator('canvas');
  await expect(page.getByRole('button', { name: 'Spara redigerad kopia' })).toBeEnabled();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + 30, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 60, { steps: 10 });
  await page.mouse.up();
  await page.getByLabel('Verktyg').selectOption('text');
  await page.getByLabel('Text i bilden').fill('Test');
  await canvas.click({ position: { x: 25, y: 30 } });
  await page.getByRole('button', { name: 'Spara redigerad kopia' }).click();
  await expect(page.getByRole('status')).toContainText('saved-2.png');
  expect(state.images['saved-2.png'].equals(original)).toBe(false);
  await page.getByRole('button', { name: 'Öppna bild', exact: true }).click();
  await expect(page.getByText('Öppnad bild: saved-2.png')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spara redigerad kopia' })).toBeEnabled();
  const pixels = await canvas.evaluate((element) => {
    const context = element.getContext('2d');
    const line = Array.from(context.getImageData(80, 60, 1, 1).data);
    const text = context.getImageData(20, 5, 80, 30).data;
    let ink = 0;
    for (let i = 0; i < text.length; i += 4) if (text[i + 1] < 200) ink++;
    return { line, ink };
  });
  expect(pixels.line[1]).toBeLessThan(150);
  expect(pixels.ink).toBeGreaterThan(10);
  expect(state.unhandled).toEqual([]);
});

test('Mobilvy ryms på skärmen och övrig personal får ingen bildeditor', async ({ page }) => {
  const state = await setup(page, 'PRACTITIONER');
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await openJournal(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/mobile-journal.png', fullPage: true });
  await page.getByRole('button', { name: 'Bilder', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Redigera bild' })).toHaveCount(0);
  expect(state.unhandled).toEqual([]);
});
