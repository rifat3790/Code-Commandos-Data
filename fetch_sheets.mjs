fetch('https://docs.google.com/spreadsheets/d/1IRIDbowvg0qM9wqNMxegwqz4jNGl6bj9UThL0NjYScQ/edit')
  .then(r => r.text())
  .then(t => {
    const match = t.match(/\["([^"]+)",(\d+)\]/g);
    if (match) {
      console.log(match.slice(0, 20).join('\n'));
    } else {
      console.log('No sheets found');
    }
  });
