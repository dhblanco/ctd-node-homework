require("dotenv").config();
const request = require("supertest");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
const prisma = require("../db/prisma");
let agent;
let saveRes;
const { app, server } = require("../app");

beforeAll(async () => {
  // clear database
  await prisma.task.deleteMany(); // delete all tasks
  await prisma.user.deleteMany(); // delete all users
  agent = request.agent(app);
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

describe("register a user ", () => {
  let saveRes = null; // we'll declare this out here, so that we can reference it in several tests
  it("46. it creates the user entry", async () => {
    const newUser = {
      name: "John Deere",
      email: "jdeere@example.com",
      password: "Pa$$word20",
    };
    saveRes = await agent.post("/api/users/register").send(newUser);
    expect(saveRes.status).toBe(201);
  });

  it("47. registration returns an object with the expected name", async () => {
    expect(saveRes.body.user.name).toBe("John Deere");
  });

  it("48. test that the returned object includes a csrfToken", async () => {
    csrfToken = saveRes.body.csrfToken;
    expect(csrfToken).toBeDefined();
  });

  it("49. you can logon as the newly registered user", async () => {
    const loginRes = await agent
      .post("/api/users/logon")
      .send({ email: "jdeere@example.com", password: "Pa$$word20" });

    expect(loginRes.status).toBe(200);

    csrfToken = loginRes.body.csrfToken;
  });

  it("50. verify that you are logged in: /api/tasks should not return a 401", async () => {
    const res = await agent.get("/api/tasks");
    expect(res.status).not.toBe(401);
  });

  it("51. verify that you can log out", async () => {
    const res = await agent
      .post("/api/users/logoff")
      .set("X-CSRF-TOKEN", csrfToken);

    expect(res.status).toBe(200);
  });

  it("52. make sure that you are really logged out: /api/tasks should now return a 401", async () => {
    const res = await agent.get("/api/tasks");
    expect(res.status).toBe(401);
  });
});
