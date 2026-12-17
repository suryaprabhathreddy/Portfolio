/* Public handles and offline fallback. For a custom feed see README.md. */
const LC = {
  user:'surya__777', easy:146, medium:172, hard:27,
  languages:{'C++':352, JavaScript:15, Java:4},
  source:'manual', provider:'public', endpoint:''
};
LC.total=LC.easy+LC.medium+LC.hard;
const GH = {
  user:'suryaprabhathreddy',
  repos:[{name:'CODE-QUEST',url:'https://github.com/suryaprabhathreddy/CODE-QUEST',language:'HTML'}]
};

// The supplied graduation year stays independent of the change of study year.
const fourthYearFrom = Date.parse('2028-06-01T00:00:00+05:30');
const academicYearAt = time => time >= fourthYearFrom ? 'Fourth' : 'Third';
function updateStudyYear() {
  const year=academicYearAt(Date.now());
  document.getElementById('bioYear').textContent=year.toLowerCase()+'-year';
  document.getElementById('journeyYear').textContent=year+' year';
}
updateStudyYear();
document.addEventListener('visibilitychange',updateStudyYear);
setInterval(updateStudyYear,60000);
