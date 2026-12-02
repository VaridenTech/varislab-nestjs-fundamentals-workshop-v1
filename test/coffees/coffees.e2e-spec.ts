import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';

describe('[Feature] Coffees - /coffees', () => {
  const coffee = {
    name: 'Shipwreck Roast',
    brand: 'Buddy Brew',
    flavors: ['chocolate', 'vanilla'],
  };
  const expectedCoffee = expect.objectContaining({
    ...coffee,
    flavors: expect.arrayContaining(
      coffee.flavors.map((name) => expect.objectContaining({ name })),
    ),
  });
  const missingId = 999_999;
  let app: INestApplication<App>;
  let httpServer: App;

  async function createCoffee() {
    const { body } = await request(httpServer)
      .post('/coffees')
      .send(coffee)
      .expect(HttpStatus.CREATED);
    return body;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    httpServer = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it('Create [POST /]', async () => {
    const { body } = await request(httpServer)
      .post('/coffees')
      .send(coffee)
      .expect(HttpStatus.CREATED);

    expect(body).toEqual(expectedCoffee);
    expect(body.id).toEqual(expect.any(Number));

    const found = await request(httpServer)
      .get(`/coffees/${body.id}`)
      .expect(HttpStatus.OK);
    expect(found.body).toEqual(body);
  });

  it('Get all [GET /]', async () => {
    await createCoffee();

    const { body } = await request(httpServer)
      .get('/coffees')
      .expect(HttpStatus.OK);

    expect(body).toContainEqual(expectedCoffee);
  });

  it('Get one [GET /:id]', async () => {
    const created = await createCoffee();

    const { body } = await request(httpServer)
      .get(`/coffees/${created.id}`)
      .expect(HttpStatus.OK);

    expect(body).toEqual(expectedCoffee);
    expect(body.id).toBe(created.id);
  });

  it('Get one that does not exist [GET /:id]', async () => {
    const { body } = await request(httpServer)
      .get(`/coffees/${missingId}`)
      .expect(HttpStatus.NOT_FOUND);

    expect(body.message).toBe(`Coffee #${missingId} not found`);
  });

  it('Update one [PATCH /:id]', async () => {
    const created = await createCoffee();
    const name = 'New and Improved Shipwreck Roast';

    const { body } = await request(httpServer)
      .patch(`/coffees/${created.id}`)
      .send({ name })
      .expect(HttpStatus.OK);
    expect(body).toEqual({ ...created, name });

    const found = await request(httpServer)
      .get(`/coffees/${created.id}`)
      .expect(HttpStatus.OK);
    expect(found.body).toEqual({ ...created, name });
  });

  it('Update one that does not exist [PATCH /:id]', async () => {
    await request(httpServer)
      .patch(`/coffees/${missingId}`)
      .send({ name: 'Nobody' })
      .expect(HttpStatus.NOT_FOUND);
  });

  it('Delete one [DELETE /:id]', async () => {
    const created = await createCoffee();

    await request(httpServer)
      .delete(`/coffees/${created.id}`)
      .expect(HttpStatus.OK);

    await request(httpServer)
      .get(`/coffees/${created.id}`)
      .expect(HttpStatus.NOT_FOUND);
    await request(httpServer)
      .delete(`/coffees/${created.id}`)
      .expect(HttpStatus.NOT_FOUND);
  });

  it('Reject a body with a wrong type [POST /]', async () => {
    const { body } = await request(httpServer)
      .post('/coffees')
      .send({ ...coffee, name: 123 })
      .expect(HttpStatus.BAD_REQUEST);

    expect(body.message).toContain('name must be a string');
  });

  it('Reject an unknown property [POST /]', async () => {
    const { body } = await request(httpServer)
      .post('/coffees')
      .send({ ...coffee, isAdmin: true })
      .expect(HttpStatus.BAD_REQUEST);

    expect(body.message).toContain('property isAdmin should not exist');
  });

  it('Reject an id that is not a number [GET /:id]', async () => {
    const { body } = await request(httpServer)
      .get('/coffees/abc')
      .expect(HttpStatus.BAD_REQUEST);

    expect(body.message).toBe('Validation failed (numeric string is expected)');
  });
});
