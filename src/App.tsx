import 'dockview-react/dist/styles/dockview.css';
import '@/theme/dockview.css';
import './App.css'
import {useEffect} from "react";
import EditorTab from "./editor/EditorTab.tsx";
import ComponentTree from "./components/ComponentTree.tsx";
import Toolbar from "@/toolbar/Toolbar.tsx";
import {startMcpBridgeClient} from "@/bridge/wsClient.ts";
import {
  type DockviewApi,
  DockviewReact,
  type DockviewReadyEvent,
  type IDockviewPanelProps,
  themeDark,
  themeLight
} from "dockview-react";
import {ReactFlowProvider} from "@xyflow/react";
import {PropertiesPanel} from "@/editor/properties/PropertiesPanel.tsx";
import {useColorMode} from "@/theme/useColorMode.ts";
import {StripeTab} from "@/layout/StripeTab.tsx";
import {ToolWindow} from "@/layout/ToolWindow.tsx";
import {LeftStripeActions} from "@/layout/LeftStripeActions.tsx";
import {SignalsPanel} from "@/signals/SignalsPanel.tsx";

function App() {
  const {mode} = useColorMode();
  const isDark = mode === 'dark';

  useEffect(() => startMcpBridgeClient(), []);

  const components: Record<string, React.FunctionComponent<IDockviewPanelProps>> = {
    editor: () => {
      return EditorTab();
    },
    componentTree: () => {
      return <ToolWindow title='Components'><ComponentTree/></ToolWindow>;
    },
    componentProperties: () => {
      return <ToolWindow title='Properties'><PropertiesPanel/></ToolWindow>;
    },
    signals: () => {
      return <SignalsPanel/>;
    },
  }

  function onReady(event: DockviewReadyEvent) {
    const api: DockviewApi = event.api;

    const editor = api.addPanel({
      id: 'editor',
      component: 'editor'
    })
    // There is only ever one editor, so it needs no tab bar.
    editor.group.header.hidden = true

    const leftGroup = api.addEdgeGroup('left', {
      id: 'left-group',
      initialSize: 323,
      collapsedSize: 40,
      minimumSize: 180
    })

    api.addPanel({
      id: 'component-tree',
      component: 'componentTree',
      title: 'Components',
      tabComponent: 'stripe',
      params: {icon: 'components'},
      position: { referenceGroup: leftGroup.id }
    })

    const rightGroup = api.addEdgeGroup('right', {
        id: 'right-group',
        initialSize: 360,
        collapsedSize: 40,
        minimumSize: 320
    })

    api.addPanel({
      id: 'component-properties',
      component: 'componentProperties',
      title: 'Properties',
      tabComponent: 'stripe',
      params: {icon: 'properties'},
      position: { referenceGroup: rightGroup.id }
    })

    const bottomGroup = api.addEdgeGroup('bottom', {
      id: 'bottom-group',
      initialSize: 240,
      minimumSize: 140
    })

    const signals = api.addPanel({
      id: 'signals',
      component: 'signals',
      position: { referenceGroup: bottomGroup.id }
    })
    // Opened and closed from the left stripe instead (see LeftStripeActions).
    signals.group.header.hidden = true
  }

  return (
      <div id='app'>
        <ReactFlowProvider>
          <div className="dockview-container">
            <Toolbar/>
            <div className="dockview-viewport">
              <DockviewReact
                  theme={{...(isDark ? themeDark : themeLight), gap: 8}}
                  components={components}
                  tabComponents={{stripe: StripeTab}}
                  rightHeaderActionsComponent={LeftStripeActions}
                  // The layout is fixed: dragging a side panel into the editor's group would hide the editor.
                  disableDnd
                  disableFloatingGroups
                  onReady={onReady}></DockviewReact>
            </div>
          </div>
        </ReactFlowProvider>
      </div>
  );
}

export default App
