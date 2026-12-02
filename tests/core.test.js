"use strict";

const test=require("node:test"),assert=require("node:assert/strict"),Core=require("../pixel-core.js");

test("creates a transparent grid",()=>assert.deepEqual(Core.createGrid(3,2),[null,null,null,null,null,null]));

test("rejects invalid grid dimensions",()=>{assert.throws(()=>Core.createGrid(129,1),RangeError);
assert.throws(()=>Core.createGrid(0,2),RangeError);
});

test("sets pixels only inside the grid",()=>{const p=Core.createGrid(2,2);
assert.equal(Core.setPixel(p,2,2,1,0,"#abcdef"),true);
assert.equal(Core.setPixel(p,2,2,1,0,"#abcdef"),false);
assert.equal(Core.setPixel(p,2,2,-1,0,"#fff"),false);
assert.equal(p[1],"#abcdef");
});

test("flood fill replaces only the connected region",()=>{const p=["#111111","#111111","#222222","#111111","#222222","#222222","#111111","#111111","#222222"];
assert.equal(Core.floodFill(p,3,3,0,0,"#abcdef"),5);
assert.deepEqual(p,["#abcdef","#abcdef","#222222","#abcdef","#222222","#222222","#abcdef","#abcdef","#222222"]);
});

test("flood fill does nothing when the colour matches",()=>{const p=Core.createGrid(2,2,"#123456");
assert.equal(Core.floodFill(p,2,2,0,0,"#123456"),0);
});

test("project round-trip validates and copies pixel data",()=>{const p=[null,"#aabbcc","#112233",null],saved=Core.makeProject(2,2,p,"Tiny test"),loaded=Core.validateProject(JSON.parse(JSON.stringify(saved)));
assert.equal(loaded.name,"Tiny test");
assert.deepEqual(loaded.pixels,p);
assert.notEqual(loaded.pixels,p);
});

test("project validation rejects malformed data",()=>{assert.throws(()=>Core.validateProject({schema:"wrong"}),TypeError);
assert.throws(()=>Core.validateProject({schema:Core.SCHEMA,width:2,height:2,pixels:[null]}),/does not match/);
assert.throws(()=>Core.validateProject({schema:Core.SCHEMA,width:1,height:1,pixels:["red"]}),/invalid colour/);
});
