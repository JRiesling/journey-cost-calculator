// Compares the static UK fallback prices in server.js (which the price refresh keeps in step with
// the guides) against the live UK average, and checks the country price file's month.
// Prints "STALE: <reason>" lines and exits 1 if anything is out of date.
const fs = require('fs');
const server = fs.readFileSync('server.js', 'utf8');
const m = server.match(/UK_FALLBACK = \{ petrol: ([\d.]+), diesel: ([\d.]+)/);
const problems = [];
(async () => {
  if (!m) { console.log('STALE: could not read UK_FALLBACK from server.js'); process.exit(1); }
  const [fp, fd] = [parseFloat(m[1]), parseFloat(m[2])];
  try {
    const live = await (await fetch('https://fuel-smarter.com/api/uk-prices')).json();
    if (live && live.live) {
      const dp = Math.abs(live.petrol / fp - 1) * 100, dd = Math.abs(live.diesel / fd - 1) * 100;
      console.log(`live ${live.petrol}/${live.diesel} vs static ${fp}/${fd} (${dp.toFixed(1)}% / ${dd.toFixed(1)}%)`);
      if (dp > 4 || dd > 4) problems.push(`Static UK prices (${fp}p petrol / ${fd}p diesel) are more than 4% away from the live UK average (${live.petrol}p / ${live.diesel}p).`);
    } else console.log('Live UK average not available; skipped price comparison');
  } catch (e) { console.log('Could not reach live site: ' + e.message); }
  const g = JSON.parse(fs.readFileSync('public/data/fuel-prices-global.json', 'utf8'));
  const now = new Date(), months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const [mon, yr] = String(g.updated).split(' ');
  const age = (now.getFullYear() - parseInt(yr)) * 12 + now.getMonth() - months.indexOf(mon);
  console.log(`country prices updated: ${g.updated} (${age} month(s) old)`);
  if (!(age <= 1)) problems.push(`Country prices file says "${g.updated}", which is ${age} months old.`);
  problems.forEach(p => console.log('STALE: ' + p));
  process.exit(problems.length ? 1 : 0);
})();
