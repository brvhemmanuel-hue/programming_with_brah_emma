import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.error(e); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (<div style={{ padding: 40, textAlign: 'center', fontFamily: 'system-ui' }}>
      <h2>Something went wrong</h2><p>Please reload the page.</p>
      <button onClick={() => location.assign('/')} style={{ padding: '10px 20px', fontSize: 16 }}>Go to home</button></div>);
  }
}
