import app from './app';

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 GogaTrack backend running on http://localhost:${PORT}`);
  console.log(`=================================================`);
});
