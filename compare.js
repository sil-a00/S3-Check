const {inspect,summarize}=require('./src')
const fs=require('node:fs')
function compare(event,limit){
 const baseline=summarize(event)
 const proposed=summarize(event,limit)
 const changes=[]
 event.Records.forEach((record,i)=>{
   const before=inspect(record,5242880),after=inspect(record,limit)
   if(before!==after) changes.push({record:i+1,bytes:record.s3.object.size,before,after})
 })
 return {baselineBytes:5242880,proposedBytes:limit,baseline,proposed,changes}
}
module.exports=compare
if(require.main===module){
 try{
  const event=JSON.parse(fs.readFileSync(process.argv[2]||'sample.json','utf8'))
  const result=compare(event,Number(process.argv[3]||6291456))
  console.log(JSON.stringify(result,null,2))
 }catch(e){console.error(e.message);process.exitCode=1}
}
