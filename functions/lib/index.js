"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.respondToFriendRequest = exports.sendFriendRequest = exports.updateLeaderboard = exports.translateWords = exports.generateStory = exports.identifyObjects = void 0;
var vision_1 = require("./vision");
Object.defineProperty(exports, "identifyObjects", { enumerable: true, get: function () { return vision_1.identifyObjects; } });
var story_1 = require("./story");
Object.defineProperty(exports, "generateStory", { enumerable: true, get: function () { return story_1.generateStory; } });
var translate_1 = require("./translate");
Object.defineProperty(exports, "translateWords", { enumerable: true, get: function () { return translate_1.translateWords; } });
var leaderboard_1 = require("./leaderboard");
Object.defineProperty(exports, "updateLeaderboard", { enumerable: true, get: function () { return leaderboard_1.updateLeaderboard; } });
var friends_1 = require("./friends");
Object.defineProperty(exports, "sendFriendRequest", { enumerable: true, get: function () { return friends_1.sendFriendRequest; } });
Object.defineProperty(exports, "respondToFriendRequest", { enumerable: true, get: function () { return friends_1.respondToFriendRequest; } });
//# sourceMappingURL=index.js.map