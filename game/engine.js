(function (root) {
  const config=root.SkyboundConfig;
  const physics=root.SkyboundPhysics;
  const match=root.SkyboundMatch;
  root.SkyboundGame={
    W:config.W,
    FLOOR:config.FLOOR,
    classes:config.classes,
    platforms:config.platforms,
    emptyInput:physics.emptyInput,
    createMatch:match.createMatch,
  };
})(globalThis);
