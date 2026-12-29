// Läuft auch, wenn ein Modul nicht lädt oder der Browser zu alt ist
function loadFail(){if(!window.ready){document.getElementById('menuText').textContent='Das Spiel konnte nicht geladen werden. Prüfe die Verbindung und tippe auf „Neu laden“.';var b=document.getElementById('resume');b.hidden=false;b.textContent='Neu laden';b.onclick=function(){location.reload()}}}
if(!('noModule' in document.createElement('script')))loadFail()
// Ladefehler von Modulen steigen nicht auf, sind aber beim Einfangen sichtbar
addEventListener('error',function(e){if(e.target&&e.target.id==='mainjs')loadFail()},true)
