const { userSchema } = require("../validation/userSchema");
const { taskSchema, patchTaskSchema } = require("../validation/taskSchema");

describe("user object validation tests", () => {
  it("1. doesn't permit a trivial password", () => {
    const { error } = userSchema.validate(
      { name: "Bob", email: "bob@sample.com", password: "password" },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "password"),
    ).toBeDefined();
  });

  it("2. requires an email be specified", () => {
    const { error } = userSchema.validate(
      {
        name: "Bobby",
        password: "BobbyHas1ValidPassword!",
      },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "email"),
    ).toBeDefined();
  });

  it("3. does not accept an invalid email", () => {
    const { error } = userSchema.validate(
      {
        name: "Bobbo",
        email: "not-mail-dot-com",
        password: "BobboAlsoHas1ValidPassword!",
      },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "email"),
    ).toBeDefined();
  });

  it("4. requires a password", () => {
    const { error } = userSchema.validate(
      {
        name: "Bobatha",
        email: "bobatha@me.com",
      },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "password"),
    ).toBeDefined();
  });

  it("5. requires a name", () => {
    const { error } = userSchema.validate(
      {
        email: "WhereIsBob@me.com",
        password: "DoesBobHave1Password?",
      },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "name"),
    ).toBeDefined();
  });

  it("6. requires a valid name (between 3 and 30 characters)", () => {
    const tooShort = userSchema.validate(
      {
        name: "Bo",
        email: "boisnotbob@me.com",
        password: "BoAlsoHas1ValidPassword!",
      },
      { abortEarly: false },
    );
      expect(tooShort.error).toBeDefined();
  });

  it("6. requires a valid name (between 3 and 30 characters)", () => {
    const tooLong = userSchema.validate(
      {
        name: "B".repeat(31),
        email: "bb@me.com",
        password: "BBhas1LONGname!",
      },
      { abortEarly: false },
    );
    expect(tooLong.error).toBeDefined();
  });

  it("7. validating a valid user object returns a falsy error", () => {
    const { error } = userSchema.validate(
      {
        name: "Bobushka",
        email: "grandma@bob.com",
        password: "EvenBobushkaHas1Password!",
      },
      { abortEarly: false },
    );

    expect(error).toBeFalsy();
  });
});

describe("task object validation tests", () => {
  it("8. requires a title", () => {
    const { error } = taskSchema.validate(
      {
        isCompleted: false,
      },
      { abortEarly: false },
    );
    expect(
      error?.details?.find((detail) => detail.context.key == "title"),
    ).toBeDefined();
  });

  it("9. if an isCompleted value is specified, it must be valid", () => {
    const { error } = taskSchema.validate(
      {
        title: "Meet someone named Bob",
        isCompleted: "yes",
      },
      { abortEarly: false },
    );

    expect(
      error?.details?.find((detail) => detail.context.key == "isCompleted"),
    ).toBeDefined();
  });

  it("10. if an isCompleted value is not specified but the rest of the object is valid, a default of false is provided by validation", () => {
    const { value } = taskSchema.validate(
      {
        title: "Meet another Bob",
      },
      { abortEarly: false },
    );

    expect(value.isCompleted).toBe(false);
  });

  it("11. if isCompleted in the provided object has the value true, it remains true after validation", () => {
    const { value } = taskSchema.validate(
      {
        title: "Attend a Bob convention",
        isCompleted: true,
      },
      { abortEarly: false },
    );

    expect(value.isCompleted).toBe(true);
  });
});

describe("patch task validation tests", () => {
  it("12. does not require a title", () => {
    const { error } = patchTaskSchema.validate(
      {
        priority: "high",
      },
      { abortEarly: false },
    );

    expect(error).toBeFalsy();
  });

  it("13. if no value is provided for isCompleted this remains undefined in the returned value", () => {
    const { value } = patchTaskSchema.validate(
      {
        title: "Say hello to Bob",
      },
      { abortEarly: false },
    );

    expect(value.isCompleted).toBeUndefined();
  });
});
