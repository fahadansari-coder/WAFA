// Edit this file to change prices and add services.
window.WAFA = {
  shop: "XCELLENT",
  categories: [
    {id:"xerox", short:"Xerox", name:"Xerox", sub:"Document photocopying", mark:"▤", color:"blue", services:[
      {id:"x-single",name:"Single-sided Xerox",detail:"Plain documents, PAN cards and other one-sided originals.",unit:"copy", tiers:[[1,3],[2,5]],bulk:2},
      {id:"x-combined",name:"Both sides on one side of paper",detail:"Aadhaar cards, ration cards and other two-sided originals.",unit:"copy",price:4},
      {id:"x-duplex",name:"Double-sided Xerox",detail:"Front and back printed on both sides of the paper.",unit:"copy",price:4}
    ]},
    {id:"bw",name:"Black & white printout",sub:"Standard & specialty paper",mark:"◫",color:"slate",discount:true,services:[
      {id:"bw-single",name:"Single-sided",price:5,unit:"sheet"},
      {id:"bw-double",name:"Double-sided",price:6,unit:"sheet"},
      {id:"bw-gloss",name:"Glossy paper",price:40,unit:"sheet"},
      {id:"bw-sticker",name:"Sticker paper",price:15,unit:"sheet"}
    ]},
    {id:"colour",name:"Colour Xerox & printout",sub:"Standard & specialty paper",mark:"◉",color:"purple",services:[
      {id:"c-single",name:"Single-sided",price:10,unit:"sheet"},
      {id:"c-double",name:"Double-sided",price:15,unit:"sheet"},
      {id:"c-gloss",name:"Glossy paper",price:40,unit:"sheet"},
      {id:"c-sticker",name:"Sticker paper",price:15,unit:"sheet"}
    ]},
    {id:"lamination",name:"Lamination",sub:"Protect your important documents",mark:"▱",color:"mint",discount:true,services:[
      {id:"l-small",name:"Debit card",price:10,unit:"item"},
      {id:"l-aadhaar",name:"Aadhaar card",price:20,unit:"item"},
      {id:"l-medium",name:"Medium",detail:"Larger than Aadhaar, smaller than A4.",price:20,unit:"item"},
      {id:"l-a4",name:"A4",price:20,unit:"item"},
      {id:"l-legal",name:"Legal",price:25,unit:"item"},
      {id:"l-jumbo",name:"A3",price:40,unit:"item"}
    ]},
    {id:"photos",name:"Passport size photos",sub:"Printed on glossy paper",mark:"▧",color:"amber",services:[
      {id:"p-eight",name:"Set of 8 photos",detail:"Fixed set of 8 passport size photos.",price:50,unit:"set"},
      {id:"p-a4",name:"A4 photo sheet",detail:"Fixed number of passport size photos per A4 sheet.",price:100,unit:"sheet"}
    ]},
    {id:"custom",name:"Custom text printout",sub:"Prepared to your requirements",mark:"✎",color:"rose",services:[
      {id:"custom-text",name:"Custom text preparation & print",detail:"Text prepared according to your instructions.",price:30,unit:"request"}
    ]}
  ]
};
