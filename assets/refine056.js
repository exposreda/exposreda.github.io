// Floating helper disabled; contextual helper remains.
toggleDog=function(){$('dog').classList.add('hidden');document.body.classList.remove('dog-open')};
dogVisibility51=function(){document.querySelector('.dog-launch').classList.add('hidden');toggleDog()};
if(pref51('expoDog','smart')==='manual'){put51('expoDog','smart');$('dog51').value='smart'}
dogVisibility51();
