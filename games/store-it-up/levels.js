"use strict";
// The chapters and levels of Store It Up. The map symbols are explained in puzzle.js.
// After changing a map, run: node tools/make_store_levels.js check
//   food    which crate to draw (art.js FOODS)
//   guest   who goes inside when the level is done (art.js GUESTS)
window.STORE_CHAPTERS = [
  {
    id: "ark", name: "Noah's Ark", unit: "Day", shape: "square", scene: "ark", hero: "noah",
    done: "All aboard! “And the LORD shut him in.” (Genesis 7:16)",
    levels: [
      { food: "hay", guest: "sheep", map: ["--#--", "@$---", "--#-."],
        story: "The ark is built! Help Noah push the hay into place so the sheep can come in." },
      { food: "fruit", guest: "rabbit", map: [".---#", ".-$-#", "---$@", "--###"],
        story: "Two baskets of fruit today. The rabbits are already hopping at the door." },
      { food: "sack", guest: "camel", map: [".----", ".--##", "--$--", "#-@$-", "---##"],
        story: "The camels walked a long way. Put the grain away and let them in." },
      { food: "fruit", guest: "elephant", map: ["-##---", "@$--$-", "#$.---", "-----.", "-----."],
        story: "Elephants eat a lot! Noah needs three big baskets stored before they come in." },
      { food: "hay", guest: "giraffe", map: ["-----#", "-$--#-", "#-$$--", "---@.-", "----.."],
        story: "Mind your heads! Stack the hay in the corner to make room for the giraffes." },
      { food: "sack", guest: "lion", map: ["----#-", "----$-", "-#$---", "-$@#..", "#--##."],
        story: "The lions are waiting quietly. Store the food before they get hungry." },
      { food: "hay", guest: "dove", map: ["---#--", "--$#$-", "----$@", "#---##", "-#--.-", "----.."],
        story: "Dark clouds are coming. Store the last of the food and bring in the doves!" }
    ]
  },
  {
    id: "egypt", name: "Joseph's Storehouse", unit: "Year", shape: "square", scene: "egypt", hero: "joseph",
    done: "Seven good years are stored. When the famine came, “Joseph opened all the storehouses.” (Genesis 41:56)",
    levels: [
      { food: "jar", guest: "donkey", map: ["##----", "##@-$-", ".-$#$-", "..---#", "#--#--"],
        story: "Seven good years have begun. Help Joseph store the first harvest for Pharaoh." },
      { food: "sack", guest: "donkey", map: ["-#----", "-----.", "#$--#.", "-$$-#.", "--@-#-"],
        story: "Another big harvest! Line up the sacks along the far wall." },
      { food: "jar", guest: "donkey", map: [".$--@--", ".#-$$--", ".#-$-#-", ".-----#", "---##--"],
        story: "Every city keeps the grain from its own fields. This storeroom needs four jars." },
      { food: "sack", guest: "donkey", map: ["..--#--", "-.--#--", "#--$-$-", "@$--$--", "##-##-."],
        story: "Halfway through the good years. One sack belongs all by itself. Which one?" },
      { food: "jar", guest: "donkey", map: ["---....", "--#-##-", "#--$@-#", "-$-#---", "#-#-$$-", "-------"],
        story: "The storehouse is getting crowded. Think before you push!" },
      { food: "sack", guest: "donkey", map: ["#-#-#--", "--$-$$-", "----$@-", "#---###", "..----#", "#.----."],
        story: "There is so much grain that Joseph has stopped counting it." },
      { food: "jar", guest: "donkey", map: ["..--.-#", "--#-#--", "#..$-#-", "--$----", "#-#$$$#", "###--@-"],
        story: "The last good year. Fill the storehouse, because seven hungry years are next." }
    ]
  },
  {
    id: "bees", name: "The Bees' Deck", unit: "Hive", shape: "hex", scene: "ark", hero: "noah",
    done: "Every hive is happy, and the honey is safe and sound. 🍯",
    levels: [
      { food: "honey", guest: "bee", map: [".---", "@$--", "###-"],
        story: "The bees built their own deck, and every floor tile has six sides! Push the honey home." },
      { food: "honey", guest: "butterfly", map: ["@-#.-", "$--$-", "#---#", "----."],
        story: "Two honey jars, six ways to push. The butterflies would love a taste." },
      { food: "honey", guest: "mouse", map: ["--#--", "-$--#", "--$$#", ".-#@#", ".---."],
        story: "Three jars now. The mice promise not to nibble." },
      { food: "honey", guest: "fox", map: ["--##--", "-$--##", "--$$##", "-#-@#-", "--.-.."],
        story: "The foxes smell something sweet. Put it all away before you let them in." },
      { food: "honey", guest: "bear", map: ["---#--", "--$#--", "--#-#$", "#$--$-", "..+.--"],
        story: "Here come the bears. Hide the honey, quick!" }
    ]
  }
];
