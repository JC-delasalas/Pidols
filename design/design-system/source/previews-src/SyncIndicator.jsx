// @meta group="Molecules" height=240 subtitle="Offline-first: always say where the data is"
function App() {
  return <div className="pv"><div className="ph-stack-sm" style={{ justifyItems: 'start' }}>
    <P.SyncIndicator state="online" lastSynced="6:41 AM" />
    <P.SyncIndicator state="syncing" pending={7} />
    <P.SyncIndicator state="offline" pending={12} />
    <P.SyncIndicator state="conflict" pending={1} onResolve={() => {}} />
    <P.SyncIndicator state="error" lastSynced="5:58 AM" onRetry={() => {}} />
  </div></div>;
}
