const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const jobs=[['kindlab-mark-light',1024,1024,null],['kindlab-mark-dark',1024,1024,null],['kindlab-app-icon-light',1024,1024,null],['kindlab-app-icon-dark',1024,1024,null],['kindlab-lockup-light',0,512,null],['kindlab-lockup-dark',0,512,null]];
  for (const [n,w,h] of jobs) {
    const svg=fs.readFileSync(`brand/${n}.svg`,'utf8'); const vb=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const H=h, W=w||Math.round(h*vb[2]/vb[3]);
    await p.setViewportSize({width:W,height:H});
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="\d+" height="\d+"/,`width="${W}" height="${H}"`)}</body></html>`);
    await p.screenshot({path:`brand/${n}.png`, omitBackground:true, clip:{x:0,y:0,width:W,height:H}});
  }
  await b.close();
})();
