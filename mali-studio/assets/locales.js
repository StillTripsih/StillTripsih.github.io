'use strict';
(()=>{
 const query=new URL(location.href);
 const code=query.searchParams.get('lang');
 if(!['en','th','ru','uk','he','fr'].includes(code))return;
 query.searchParams.delete('lang');
 query.pathname='/mali-studio/'+(code==='en'?'':code+'/');
 if(code===document.documentElement.lang)history.replaceState(null,'',query.href);
 else location.replace(query.href);
})();
