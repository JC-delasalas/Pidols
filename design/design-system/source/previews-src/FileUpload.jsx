// @meta group="Molecules" height=470 subtitle="Drop zone + file list with per-file progress, queue and error"
function App() {
  const files = [{ name: 'BIR-COR-2303.pdf', size: '412 KB', status: 'done' }, { name: 'site-photo-frontage.jpg', size: '2.4 MB', status: 'uploading', progress: 62 },
    { name: 'lease-contract.pdf', size: '14.1 MB', status: 'error', error: 'Over 10 MB. Compress it or upload pages separately.' }, { name: 'audit-photo-oven.jpg', size: '1.1 MB', status: 'queued' }];
  return <div className="pv"><div style={{ maxWidth: 520 }}><P.FileUpload label="Site approval documents" files={files} /></div></div>;
}
