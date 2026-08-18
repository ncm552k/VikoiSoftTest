import SectionView from './components/SectionView';
import Test1 from './features/Test1/Test1';
import Test2 from './features/Test2/Test2';
import Test3 from './features/Test3/Test3';

function App() {
  return (
    <main className="bg-gray-400 min-h-screen py-8">
      <div className="max-w-300 mx-auto bg-white">
        <SectionView title="Test1">
          <Test1 />
        </SectionView>

        <SectionView title="Test2">
          <Test2 />
        </SectionView>

        <SectionView title="Test3">
          <Test3 />
        </SectionView>
      </div>
    </main>
  );
}

export default App;
