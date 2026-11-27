var os = function() {
	var ua = navigator.userAgent,
	isWindowsPhone = /(?:Windows Phone)/.test(ua),
	isSymbian = /(?:SymbianOS)/.test(ua) || isWindowsPhone, 
	isAndroid = /(?:Android)/.test(ua), 
	isFireFox = /(?:Firefox)/.test(ua), 
	isChrome = /(?:Chrome|CriOS)/.test(ua),
	isTablet = /(?:iPad|PlayBook)/.test(ua) || (isAndroid && !/(?:Mobile)/.test(ua)) || (isFireFox && /(?:Tablet)/.test(ua)),
	isPhone = /(?:iPhone)/.test(ua) && !isTablet,
	isPc = !isPhone && !isAndroid && !isSymbian && !isTablet;
	return {
		isTablet: isTablet,
		isPhone: isPhone,
		isAndroid : isAndroid,
		isPc : isPc
	};
}();

function bulo(code)
{


if (code=="wechat"){// wechat
document.writeln('<div class="fixBox"><a id="goTop" href="javascript:scroll(0,0)" title="top">top</a></div>');
}
if (code=="picSide"){// picSide
document.writeln('<div class="endCon"><div class="endShare">');
document.writeln('<div class="endBtn clearfix">');
document.writeln('<a id="rePlayBut" href="javascript:;" class="btnReplay fl" onclick="showpic(\'next\', 1);">再看一次</a>');
document.writeln('<a id="nextPicsBut" class="btnEnter fr"  href="/photo/">进入图片中心</a></div>');
document.writeln('</div>');
}
if (code=="so"){// baidu so
document.writeln('<div class="fr pt10"><form action="http://so.qibuluo.com/cse/search" method="get" target="_blank" autocomplete="off" id="bdcs-search-form">');
document.writeln('<input type="hidden" name="s" value="12012157383957534870">');
document.writeln('<input type="hidden" name="entry" value="1">');
document.writeln('<input type="text" name="q" class="bdcs-search-form-input" id="bdcs-search-form-input" placeholder="这里搜索..." >');
document.writeln('<input type="submit" class="bdcs-search-form-submit " id="bdcs-search-form-submit" value="搜索">');
document.writeln('</form></div>');
}

}//bulo(code) end
//goTop JS code
function toTopHide(){
document.documentElement.scrollTop+document.body.scrollTop>400?document.getElementById("goTop").style.display="block":document.getElementById("goTop").style.display="none";
}
window.onscroll=toTopHide
//主函数
var picShow=function(){
var interv=7000; //切换间隔时间
var interv2=10; //切换速速
var opac1=70; //文字背景的透明度
var source="fade" //焦点轮换图片容器的id名称
//获取对象
function getTag(tag,obj){if(obj==null){return document.getElementsByTagName(tag)}else{return obj.getElementsByTagName(tag)}}
function getid(id){return document.getElementById(id)};
var opac=0,j=0,t=63,num,scton=0,timer,timer2,timer3;var id=getid(source);id.removeChild(getTag("div",id)[0]);var li=getTag("li",id);var div=document.createElement("div");var title=document.createElement("div");var span=document.createElement("span");var button=document.createElement("div");button.className="button";for(var i=0;i<li.length;i++){var a=document.createElement("a");a.innerHTML=i+1;a.onclick=function(){clearTimeout(timer);clearTimeout(timer2);clearTimeout(timer3);j=parseInt(this.innerHTML)-1;scton=0;t=63;opac=0;fadeon();};a.className="b1";a.onmouseover=function(){this.className="b2"};a.onmouseout=function(){this.className="b1";sc(j)};button.appendChild(a);}
//控制图层透明度
function alpha(obj,n){if(document.all){obj.style.filter="alpha(opacity="+n+")";}else{obj.style.opacity=(n/100);}}
//控制焦点按钮
function sc(n){for(var i=0;i<li.length;i++){button.childNodes[i].className="b1"};button.childNodes[n].className="b2";}
title.className="num_list";title.appendChild(span);alpha(title,opac1);id.className="d1";div.className="d2";id.appendChild(div);id.appendChild(title);id.appendChild(button);
//渐显
var fadeon=function(){opac+=5;div.innerHTML=li[j].innerHTML;span.innerHTML=getTag("img",li[j])[0].alt;alpha(div,opac);if(scton==0){sc(j);num=-2;scrolltxt();scton=1};if(opac<100){timer=setTimeout(fadeon,interv2)}else{timer2=setTimeout(fadeout,interv);};}
//渐隐
var fadeout=function(){opac-=5;div.innerHTML=li[j].innerHTML;alpha(div,opac);if(scton==0){num=2;scrolltxt();scton=1};if(opac>0){timer=setTimeout(fadeout,interv2)}else{if(j<li.length-1){j++}else{j=0};fadeon()};}
//滚动文字
var scrolltxt=function(){t+=num;span.style.marginTop=t+"px";if(num<0&&t>3){timer3=setTimeout(scrolltxt,interv2)}else if(num>0&&t<62){timer3=setTimeout(scrolltxt,interv2)}else{scton=0}};
fadeon();
}

/* ============================================================================
   News App (also in app.js) — added to a.js too
   Guarded so it won't redefine if app.js is also loaded
   ============================================================================ */
if (typeof NewsStorage === 'undefined') {

const SITE_URL = "https://mimohivi4.github.io/news";
const STORAGE_KEYS = { articles: "news_articles", redirects: "news_redirects" };

class NewsStorage {
  static getArticles(){try{const r=localStorage.getItem(STORAGE_KEYS.articles);return r?JSON.parse(r):[];}catch(e){return [];}}
  static saveArticles(a){localStorage.setItem(STORAGE_KEYS.articles,JSON.stringify(a));}
  static getRedirects(){try{const r=localStorage.getItem(STORAGE_KEYS.redirects);return r?JSON.parse(r):[];}catch(e){return [];}}
  static saveRedirects(a){localStorage.setItem(STORAGE_KEYS.redirects,JSON.stringify(a));}
  static addArticle(art){const a=this.getArticles();art.id=Date.now();art.date=art.date||new Date().toISOString().split("T")[0];art.slug=art.slug||this.slugify(art.title);a.unshift(art);this.saveArticles(a);return art;}
  static updateArticle(id,u){const a=this.getArticles();const i=a.findIndex(x=>x.id==id);if(i===-1)return false;a[i]={...a[i],...u,id:Number(id)};this.saveArticles(a);return true;}
  static deleteArticle(id){let a=this.getArticles();a=a.filter(x=>x.id!=id);this.saveArticles(a);}
  static getArticle(id){return this.getArticles().find(x=>x.id==id);}
  static addRedirect(f,t){const r=this.getRedirects();r.push({from:f,to:t,created:new Date().toISOString()});this.saveRedirects(r);}
  static removeRedirect(i){const r=this.getRedirects();r.splice(i,1);this.saveRedirects(r);}
  static findRedirect(p){return this.getRedirects().find(r=>r.from===p);}
  static slugify(tx){return String(tx||"").toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/,"");}
}

function seedDefaultData(){
  if(NewsStorage.getArticles().length===0){
    NewsStorage.saveArticles([{id:1,title:"Welcome to your news site",content:"<p>This is your first news article. Use the <strong>Dashboard</strong> to add more articles.</p>",excerpt:"Welcome to your news site.",category:"General",date:new Date().toISOString().split("T")[0],slug:"welcome-to-your-news-site"}]);
  }
  if(NewsStorage.getRedirects().length===0){NewsStorage.saveRedirects([]);}
}

function formatDate(ds){if(!ds)return"";const d=new Date(ds);return d.toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"});}
function escapeHtml(tx){if(tx==null)return"";const d=document.createElement("div");d.textContent=String(tx);return d.innerHTML;}

function addNewsSchema(art){
  const ex=document.querySelector('script[type="application/ld+json"][data-news-schema]');if(ex)ex.remove();
  const schema={"@context":"https://schema.org","@type":"NewsArticle","headline":art.title||"","image":SITE_URL+"/","datePublished":art.date||new Date().toISOString().split("T")[0],"dateModified":art.date||new Date().toISOString().split("T")[0],"author":{"@type":"Person","name":"mimohivi4"},"publisher":{"@type":"Organization","name":"mimohivi4 News","logo":{"@type":"ImageObject","url":SITE_URL+"/"}},"description":art.excerpt||"","articleBody":art.content||"","mainEntityOfPage":{"@type":"WebPage","@id":SITE_URL+"/article.html?id="+art.id}};
  const s=document.createElement("script");s.type="application/ld+json";s.setAttribute("data-news-schema","true");s.text=JSON.stringify(schema);document.head.appendChild(s);
}

function generateSitemap(){
  const arts=NewsStorage.getArticles();const now=new Date().toISOString().split("T")[0];let xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  xml+=`  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;
  arts.forEach(a=>{xml+=`  <url>\n    <loc>${SITE_URL}/article.html?id=${a.id}</loc>\n    <lastmod>${a.date||now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;});
  xml+="</urlset>";
  const blob=new Blob([xml],{type:"application/xml"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="sitemap.xml";document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);return xml;
}

function showAlert(cid,msg,t="success"){const c=document.getElementById(cid);if(!c)return;c.innerHTML=`<div class="alert ${t}">${escapeHtml(msg)}</div>`;setTimeout(()=>{c.innerHTML="";},4000);}

}