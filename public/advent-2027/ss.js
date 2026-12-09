// SmartSender deeplink: UTM + fbp/fbc -> Telegram-бот. Класс кнопок: ss-dl
//настройки
  const className = "ss-dl",  
    domain = "holustudio";  
  let variables = {};
  
  //передача UTM меток. Можно добавить любые параметры из URL в список
  const findQuery = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ];


  function setQuery(queryVars) {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);


    queryVars.map(function (fieldName) {
      let paraValue = urlParams.get(fieldName);
      paraValue ? (setScopeParam(fieldName, paraValue)) : null;
    });
  }


  function getIp() {
    fetch("https://api.ipify.org/?format=json")
      .then((results) => results.json())
      .then((data) => {
        setScopeParam("client_ip_address", data.ip);
      })
      .catch((error) => {
        console.error(error);
      });
  }


  function getUserClient() {
    let userClient = navigator.userAgent;
    setScopeParam("client_user_agent", userClient);
  }


  function getCookie(name) {
    let matches = document.cookie.match(
      new RegExp(
        "(?:^|; )" +
        name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, "\\$1") +
        "=([^;]*)"
      )
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }


  function setFbParam(param, name) {
    let f = getCookie(param);
    let n = 50;
    loop(param, f, name, n);
  }


  function loop(param, f, name, n) {
    setTimeout(function () {
      f = getCookie(param);
      if (f == undefined) {
        n = --n;
        if (n > 0) {
          loop(param, f, name, n);
        }
      } else {
        setScopeParam(name, f);
      }
    }, 200);
  }


  function setScopeParam(name, value) {
    variables[name] = value;
  }


  getIp();
  getUserClient();
  setQuery(findQuery);
  setFbParam("_fbp", "fbp");
  setFbParam("_fbc", "fbc");
  if (typeof ssDeepLink === 'function') { ssDeepLink(className, domain, false, { variables: variables }); }
