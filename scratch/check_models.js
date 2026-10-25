const fs = require('fs');
const schema = fs.readFileSync('prisma/schema.prisma', 'utf8');

const targetModels = [
  'TradeAccount', 'TradeMember', 'TradeAddress', 'Quote', 'QuoteItem', 
  'QuoteVersion', 'TradeOrder', 'TradeOrderItem', 'TradeOrderMilestone', 
  'TradeShipment', 'Invoice', 'TradeHold', 'TradeMemo', 'TradeProject', 
  'TradeProjectItem', 'TradeMessage'
];

targetModels.forEach(m => {
  const start = schema.indexOf(`model ${m} {`);
  if (start !== -1) {
    const end = schema.indexOf('\n}', start);
    console.log(`=== MODEL ${m} ===`);
    console.log(schema.slice(start, end + 2));
  }
});
