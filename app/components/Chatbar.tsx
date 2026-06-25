export default function Chatbar() {
    return (
        <>
            <div className="fixed bottom-0 w-full h-16 bg-gray-800 text-white flex justify-center items-center p-4 z-50">
                <input type="text" placeholder="Type your message..." className="w-full p-2 rounded-md border border-2 border-gray-500 bg-gray-700 focus:outline-none focus:border-blue-500" />
                <button className="ml-4 bg-gray-500 p-2 rounded-md border border-2 border-gray-500 hover:bg-gray-600 cursor-pointer">Send</button>
            </div>
        </>
    )
}