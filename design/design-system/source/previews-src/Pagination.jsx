// @meta group="Molecules" height=130 subtitle="For server-paged tables; virtualise instead when all rows are loaded"
function App() { const [p, setP] = useState(4); const [ps, setPs] = useState(25); return <div className="pv"><P.Pagination page={p} pageCount={Math.ceil(1284 / ps)} total={1284} pageSize={ps} onPageChange={setP} onPageSizeChange={setPs} itemLabel="transactions" /></div>; }
