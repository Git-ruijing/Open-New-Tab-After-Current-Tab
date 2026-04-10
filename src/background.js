/**
 * Copyright (c) Arnaud Ligny <arnaud@ligny.org>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

const currentIndex = [];
let currentGroup = '-1';

const eventOnMoved = (tabId, moveInfo) => {
  console.log(moveInfo.windowId + ': tabs.onMoved - set currentIndex = moveInfo.toIndex: ' + moveInfo.toIndex);
  currentIndex[moveInfo.windowId] = moveInfo.toIndex;
  chrome.tabs.query({currentWindow: true, active: true}, tabs => {
    console.log(tabs[0].windowId + ': tabs.onMoved - set currentGroup = tab.groupId: ' + tabs[0].groupId);
    currentGroup = tabs[0].groupId;
  });
};

getCurrentActiveTab();

/**
 * Get the position of the current active tab
 */
function getCurrentActiveTab() {
  chrome.tabs.query({currentWindow: true, active: true}, tabs => {
    console.log(tabs[0].windowId + ': tabs.query - set currentIndex = tab.index: ' + tabs[0].index);
    currentIndex[tabs[0].windowId] = tabs[0].index;
    console.log(tabs[0].windowId + ': tabs.query - set currentGroup = tab.groupId: ' + tabs[0].groupId);
    currentGroup = tabs[0].groupId;
  });
  // Fallback
  chrome.windows.getCurrent(window => {
    if (!Number.isInteger(currentIndex[window.id])) {
      // Last position (default behavior)
      chrome.tabs.query({currentWindow: true}, tabs => {
        console.log(tabs[0].windowId + ': fallback - set currentIndex = tabs.length: ' + tabs.length);
        currentIndex[tabs[0].windowId] = tabs.length;
        currentGroup = '-1';
      });
    }
  });
}

/**
 * I like to move it!
 */
/* 
function moveIt(tab, event) {
  console.log(tab.windowId + ': tabs.' + event + ' - get tab.index: ' + tab.index);
  console.log(tab.windowId + ': tabs.' + event + ' - get currentIndex: ' + currentIndex[tab.windowId]);
  if (Number.isInteger(currentIndex[tab.windowId])) {
    const moveToIndex = currentIndex[tab.windowId] + 1;
    currentIndex[tab.windowId] = moveToIndex;

    if (tab.index === moveToIndex) {
      console.log(tab.windowId + ': tabs.' + event + ' - tab.index: ' + tab.index + ' === moveToIndex: ' + moveToIndex + ' (nothing to do)');

      return;
    }

chrome.tabs.move(tab.id, {
  index: moveToIndex,
}, movedTab => {
  const performScrollFix = () => {
    chrome.tabs.query({windowId: movedTab.windowId}, allTabs => {
      // 找一个接近新标签页的标签（为了让视角停留在中间）
      const nearbyTab = allTabs.find(t => {
        return t.index >= moveToIndex - 2 && 
               t.index <= moveToIndex + 2 && 
               t.id !== movedTab.id;
      });

      if (nearbyTab) {
        // 先激活新标签页
        chrome.tabs.update(movedTab.id, {active: true}, () => {
          // 再激活附近的标签页来调整视角
          setTimeout(() => {
            chrome.tabs.update(nearbyTab.id, {active: true}, () => {
              setTimeout(() => {
                chrome.tabs.update(movedTab.id, {active: true});
              }, 50);
            });
          }, 50);
        });
      } else {
        chrome.tabs.update(movedTab.id, {active: true});
      }
    });
  };

  if (
    typeof movedTab.openerTabId === 'number' && 
    movedTab.openerTabId > 0
  ) {
    // 有 opener：用原来的方式
    chrome.tabs.get(movedTab.openerTabId, openTab => {
      if (openTab && !openTab.pinned) {
        chrome.tabs.update(movedTab.openerTabId, {active: true}, () => {
          chrome.tabs.update(movedTab.id, {active: true});
        });
      } else {
        performScrollFix();
      }
    });
  } else {
    // 没有 opener：执行新的修复逻辑
    performScrollFix();
  }
});
	
    if (currentGroup >= 0) {
      chrome.tabs.group({
        tabIds: tab.id,
        groupId: currentGroup,
      });
    }

    console.log(tab.windowId + ': tabs.' + event + ' - move to: ' + moveToIndex);
  }
}*/
function moveIt(tab, event) {
  console.log(tab.windowId + ': tabs.' + event + ' - get tab.index: ' + tab.index);
  console.log(tab.windowId + ': tabs.' + event + ' - get currentIndex: ' + currentIndex[tab.windowId]);
  if (Number.isInteger(currentIndex[tab.windowId])) {
    const moveToIndex = currentIndex[tab.windowId] + 1;
    currentIndex[tab.windowId] = moveToIndex;

    if (tab.index === moveToIndex) {
      console.log(tab.windowId + ': tabs.' + event + ' - tab.index: ' + tab.index + ' === moveToIndex: ' + moveToIndex + ' (nothing to do)');
      return;
    }

    chrome.tabs.move(tab.id, {
      index: moveToIndex,
    }, movedTab => {
      // Workaround for the Chrome and Edge scrollable tabstrip issue
      if (
        typeof movedTab.openerTabId === 'number' && 
        movedTab.openerTabId > 0
      ) {
        chrome.tabs.get(movedTab.openerTabId, openTab => {
          if (openTab && !openTab.pinned) {
            chrome.tabs.update(movedTab.openerTabId, {active: true}, () => {
              chrome.tabs.update(movedTab.id, {active: true});
            });
          } else {
            chrome.tabs.update(movedTab.id, {active: true});
          }
        });
      } else {
        // ✅ 改这里：移除 setTimeout，直接快速处理
        chrome.tabs.query({windowId: movedTab.windowId}, allTabs => {
          const nearbyTab = allTabs.find(t => {
            return t.index >= moveToIndex - 2 && 
                   t.index <= moveToIndex + 2 && 
                   t.id !== movedTab.id;
          });

          if (nearbyTab) {
            chrome.tabs.update(movedTab.id, {active: true}, () => {
              // ✅ 改这里：减少延迟，从 50 改成 10 或 0
              setTimeout(() => {
                chrome.tabs.update(nearbyTab.id, {active: true}, () => {
                  setTimeout(() => {
                    chrome.tabs.update(movedTab.id, {active: true});
                  }, 5);  // ← 改这里
                });
              }, 5);  // ← 改这里
            });
          } else {
            chrome.tabs.update(movedTab.id, {active: true});
          }
        });
      }
    });

    if (currentGroup >= 0) {
      chrome.tabs.group({
        tabIds: tab.id,
        groupId: currentGroup,
      });
    }

    console.log(tab.windowId + ': tabs.' + event + ' - move to: ' + moveToIndex);
  }
}

/**
 * Move the new tab after the current one.
 */
chrome.tabs.onCreated.addListener(tab => {
  chrome.tabs.onMoved.removeListener(eventOnMoved);
  moveIt(tab, 'onCreated');
  chrome.tabs.onMoved.addListener(eventOnMoved);
});

/**
 * Remember the current tab index.
 */
chrome.runtime.onInstalled.addListener(details => {
  if (details.reason === 'install' || details.reason === 'update') {
    console.log('runtime.onInstalled');
    getCurrentActiveTab();
  }
});
chrome.windows.onFocusChanged.addListener(windowId => {
  setTimeout(() => { // https://www.reddit.com/r/chrome_extensions/comments/no7igm/chrometabsonactivatedaddlistener_not_working/
    if (windowId !== -1 && windowId !== -2) { // @see https://developer.chrome.com/docs/extensions/reference/windows/#properties
      chrome.tabs.query({windowId, active: true}, tabs => {
        console.log(tabs[0].windowId + ': windows.onFocusChanged - set currentIndex = tab.index: ' + tabs[0].index);
        currentIndex[tabs[0].windowId] = tabs[0].index;
        console.log(tabs[0].windowId + ': windows.onFocusChanged - set currentGroup = tab.groupId: ' + tabs[0].groupId);
        currentGroup = tabs[0].groupId;
      });
    }
  }, 300);
});
chrome.tabs.onActivated.addListener(activeInfo => { // eslint-disable-line no-unused-vars
  setTimeout(() => {
    chrome.tabs.query({active: true, lastFocusedWindow: true, currentWindow: true}, tabs => {
      console.log(tabs[0].windowId + ': tabs.onActivated - set currentIndex = tab.index: ' + tabs[0].index);
      currentIndex[tabs[0].windowId] = tabs[0].index;
      console.log(tabs[0].windowId + ': tabs.onActivated - set currentGroup = tab.groupId: ' + tabs[0].groupId);
      currentGroup = tabs[0].groupId;
    });
  }, 300);
});
chrome.tabs.onMoved.addListener(eventOnMoved);
// chrome.tabs.onRemoved.addListener((tabId, removeInfo) => { // eslint-disable-line no-unused-vars
//   setTimeout(() => {
//     chrome.tabs.query({active: true, lastFocusedWindow: true, currentWindow: true}, tabs => {
//       console.log(tabs[0].windowId + ': tabs.onRemoved - set currentIndex = tab.index: ' + tabs[0].index);
//       currentIndex[tabs[0].windowId] = tabs[0].index;
//       console.log(tabs[0].windowId + ': tabs.onRemoved - set currentGroup = tab.groupId: ' + tabs[0].groupId);
//       currentGroup = tabs[0].groupId;
//     });
//   }, 300);
// });

// chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
//   // ✅ 尽可能快地查询和激活
//   chrome.tabs.query({windowId: removeInfo.windowId}, allTabs => {
//     const activeTab = allTabs.find(t => t.active);
    
//     if (activeTab) {
//       const leftTab = allTabs.find(t => t.index === activeTab.index - 1);
      
//       if (leftTab) {
//         // 立即激活，不用延迟
//         chrome.tabs.update(leftTab.id, {active: true});
//       }
//     }
//   });
// });


// chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
//   // ✅ 在关闭前记录当前激活的标签
//   // 这需要配合 onActivated 事件
//   chrome.tabs.query({windowId: removeInfo.windowId, active: true}, activeTabs => {
//     if (activeTabs.length > 0) {
//       const currentActiveTab = activeTabs[0];
      
//       // ✅ 比较：被关闭的 tabId 是否等于关闭前激活的标签
//       if (tabId === currentActiveTab.id) {
//         // 关闭的是当前激活的标签，切换到左侧
//         chrome.tabs.query({windowId: removeInfo.windowId}, allTabs => {
//           // 在 allTabs 中找到原来激活标签的位置
//           const originalIndex = currentActiveTab.index;
//           const leftTab = allTabs.find(t => t.index === originalIndex - 1);
          
//           if (leftTab) {
//             chrome.tabs.update(leftTab.id, {active: true});
//             console.log(removeInfo.windowId + ': activated left tab at index ' + leftTab.index);
//           }
//         });
//       }
//       // 否则不做任何操作
//     }
//   });
// });

// ✅ 记录所有标签的信息
let allTabsInfo = {};

// ✅ 标签创建、移动时更新信息
const updateTabsInfo = (windowId) => {
  chrome.tabs.query({windowId}, tabs => {
    allTabsInfo[windowId] = {};
    tabs.forEach(tab => {
      allTabsInfo[windowId][tab.id] = {
        index: tab.index,
        active: tab.active
      };
    });
  });
};

chrome.tabs.onCreated.addListener(tab => {
  updateTabsInfo(tab.windowId);
});

chrome.tabs.onMoved.addListener((tabId, moveInfo) => {
  updateTabsInfo(moveInfo.windowId);
});

chrome.tabs.onActivated.addListener(activeInfo => {
  updateTabsInfo(activeInfo.windowId);
});

// ✅ 关闭标签时
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  const windowTabs = allTabsInfo[removeInfo.windowId];
  
  if (windowTabs && windowTabs[tabId]) {
    const closedTabInfo = windowTabs[tabId];
    
    // ✅ 检查：被关闭的标签是否是激活状态
    if (closedTabInfo.active) {
      // 是激活的标签被关闭
      // 被关闭标签的 index 就是原来的位置
      const closedTabIndex = closedTabInfo.index;
      const leftTabIndex = closedTabIndex - 1;
      
      setTimeout(() => {
        chrome.tabs.query({windowId: removeInfo.windowId}, allTabs => {
          const leftTab = allTabs.find(t => t.index === leftTabIndex);
          if (leftTab) {
            chrome.tabs.update(leftTab.id, {active: true});
            console.log(removeInfo.windowId + ': closed active tab, activated left tab at index ' + leftTabIndex);
          }
        });
      }, 5);
    }
  }
  
  // 清理已关闭标签的信息
  if (windowTabs) {
    delete windowTabs[tabId];
  }
});
