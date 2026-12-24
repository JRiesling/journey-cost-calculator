// Replaces the static UK petrol/diesel figures on the page with the live national average, when available.
(function(){
  fetch('/api/uk-prices').then(function(r){return r.ok?r.json():null;}).then(function(d){
    if(!d||!d.live)return;
    function fill(sel,v){document.querySelectorAll(sel).forEach(function(el){var f=el.getAttribute('data-fmt')||'p';el.textContent=v.toFixed(1)+(f==='pL'?'p/L':f==='plitre'?'p/litre':'p');});}
    fill('[data-uk-petrol]',d.petrol); fill('[data-uk-diesel]',d.diesel);
    // Keep the "vs UK" column consistent with the live UK petrol price shown in the table
    var tbl=document.querySelector('table.price-table');
    if(tbl){tbl.querySelectorAll('tbody tr').forEach(function(tr,i){
      if(i===0)return; var c=tr.cells; if(c.length<4)return;
      var m=c[1].textContent.match(/~(\d+)p/); if(!m)return;
      var pct=Math.round((d.petrol-parseInt(m[1],10))/d.petrol*100), last=c[3];
      last.classList.remove('cheap','expensive');
      if(Math.abs(pct)<1){last.textContent='about the same';return;}
      if(pct>0){last.textContent='~'+pct+'% cheaper';last.classList.add('cheap');}
      else{last.textContent='~'+(-pct)+'% more expensive';last.classList.add('expensive');}
    });}
    document.querySelectorAll('[data-uk-updated]').forEach(function(el){el.textContent='Live UK average, updated '+d.updated;});
  }).catch(function(){});
})();
